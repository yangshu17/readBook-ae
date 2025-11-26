// list-manage.js
const db = wx.cloud.database();

Page({
  data: {
    lists: [],
    showDialog: false,
    dialogTitle: '创建新清单',
    inputName: '',
    selectedIcon: '📝',
    iconList: ['📝', '💄', '👗', '👠', '🎒', '💍', '📱', '🎮', '📚', '🎨', '🍰', '☕', '🌸', '🎁', '✨', '💖'],
    editingId: '',
    editingIndex: -1
  },

  onLoad() {
    this.loadLists();
  },

  onShow() {
    this.loadLists();
  },

  // 加载清单列表
  async loadLists() {
    try {
      wx.showLoading({ title: '加载中...' });

      const listsResult = await db.collection('lists')
        .orderBy('order', 'asc')
        .get();

      // 获取所有商品
      const itemsResult = await db.collection('items').get();
      const allItems = itemsResult.data;

      // 计算每个清单的商品数量
      const lists = listsResult.data.map(list => {
        const count = allItems.filter(item => item.listId === list._id).length;
        return { ...list, count };
      });

      this.setData({ lists });
      wx.hideLoading();
    } catch (err) {
      wx.hideLoading();
      console.error('加载失败', err);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 显示添加清单弹窗
  showAddDialog() {
    this.setData({
      showDialog: true,
      dialogTitle: '创建新清单',
      inputName: '',
      selectedIcon: '📝',
      editingId: '',
      editingIndex: -1
    });
  },

  // 长按显示操作菜单
  showActions(e) {
    const { id, name, index } = e.currentTarget.dataset;
    
    wx.showActionSheet({
      itemList: ['重命名', '删除清单'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 重命名
          const list = this.data.lists[index];
          this.setData({
            showDialog: true,
            dialogTitle: '重命名清单',
            inputName: name,
            selectedIcon: list.icon,
            editingId: id,
            editingIndex: index
          });
        } else if (res.tapIndex === 1) {
          // 删除
          this.deleteList(id, index);
        }
      }
    });
  },

  // 删除清单
  deleteList(listId, index) {
    const list = this.data.lists[index];
    
    if (list.count > 0) {
      wx.showModal({
        title: '无法删除',
        content: '该清单下还有商品，请先清空或移动商品后再删除',
        showCancel: false
      });
      return;
    }

    wx.showModal({
      title: '确认删除',
      content: `确定要删除「${list.name}」清单吗？`,
      confirmText: '删除',
      confirmColor: '#FF6B9D',
      success: async (res) => {
        if (res.confirm) {
          try {
            wx.showLoading({ title: '删除中...' });

            await db.collection('lists')
              .doc(listId)
              .remove();

            wx.hideLoading();
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });

            this.loadLists();
          } catch (err) {
            wx.hideLoading();
            console.error('删除失败', err);
            wx.showToast({
              title: '删除失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 输入清单名称
  onInputChange(e) {
    this.setData({
      inputName: e.detail.value
    });
  },

  // 选择图标
  selectIcon(e) {
    this.setData({
      selectedIcon: e.currentTarget.dataset.icon
    });
  },

  // 隐藏弹窗
  hideDialog() {
    this.setData({
      showDialog: false
    });
  },

  // 阻止事件冒泡
  stopPropagation() {},

  // 确认弹窗
  async confirmDialog() {
    const { inputName, selectedIcon, editingId, lists } = this.data;

    if (!inputName.trim()) {
      wx.showToast({
        title: '请输入清单名称',
        icon: 'none'
      });
      return;
    }

    try {
      wx.showLoading({ title: editingId ? '更新中...' : '创建中...' });

      if (editingId) {
        // 编辑清单
        await db.collection('lists')
          .doc(editingId)
          .update({
            data: {
              name: inputName.trim(),
              icon: selectedIcon
            }
          });

        wx.showToast({
          title: '更新成功',
          icon: 'success'
        });
      } else {
        // 新建清单
        await db.collection('lists').add({
          data: {
            name: inputName.trim(),
            icon: selectedIcon,
            order: lists.length + 1,
            count: 0,
            createTime: db.serverDate()
          }
        });

        wx.showToast({
          title: '创建成功',
          icon: 'success'
        });
      }

      this.hideDialog();
      this.loadLists();
      wx.hideLoading();
    } catch (err) {
      wx.hideLoading();
      console.error('操作失败', err);
      wx.showToast({
        title: '操作失败',
        icon: 'none'
      });
    }
  }
});
