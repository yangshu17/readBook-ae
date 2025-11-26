// add-item.js
const db = wx.cloud.database();

Page({
  data: {
    imageUrl: '',
    name: '',
    note: '',
    lists: [],
    listIndex: 0,
    status: 'want',
    tempFileID: ''
  },

  onLoad() {
    this.loadLists();
    this.checkClipboard();
  },

  onShow() {
    this.loadLists();
  },

  // 加载清单列表
  async loadLists() {
    try {
      const result = await db.collection('lists')
        .orderBy('order', 'asc')
        .get();
      
      if (result.data.length > 0) {
        this.setData({
          lists: result.data
        });
      }
    } catch (err) {
      console.error('加载清单失败', err);
    }
  },

  // 检查剪贴板
  checkClipboard() {
    wx.getClipboardData({
      success: (res) => {
        const content = res.data;
        // 检测是否为小红书链接
        if (content.includes('xiaohongshu.com') || content.includes('xhslink.com')) {
          wx.showModal({
            title: '检测到小红书链接',
            content: '是否要解析这个笔记？\n（此功能需要后端支持）',
            confirmText: '暂不支持',
            cancelText: '手动添加',
            success: (modalRes) => {
              if (!modalRes.confirm) {
                // 用户选择手动添加，清空剪贴板
                wx.setClipboardData({
                  data: '',
                  success: () => {}
                });
              }
            }
          });
        }
      }
    });
  },

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        this.uploadImage(tempFilePath);
      }
    });
  },

  // 上传图片到云存储
  async uploadImage(filePath) {
    wx.showLoading({ title: '上传中...' });
    
    try {
      const cloudPath = `items/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.png`;
      const result = await wx.cloud.uploadFile({
        cloudPath,
        filePath
      });
      
      this.setData({
        imageUrl: result.fileID,
        tempFileID: result.fileID
      });
      
      wx.hideLoading();
      wx.showToast({
        title: '上传成功',
        icon: 'success'
      });
    } catch (err) {
      wx.hideLoading();
      console.error('上传失败', err);
      wx.showToast({
        title: '上传失败',
        icon: 'none'
      });
    }
  },

  // 删除图片
  removeImage() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这张图片吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            imageUrl: '',
            tempFileID: ''
          });
        }
      }
    });
  },

  // 输入商品名称
  onNameInput(e) {
    this.setData({
      name: e.detail.value
    });
  },

  // 输入备注
  onNoteInput(e) {
    this.setData({
      note: e.detail.value
    });
  },

  // 选择清单
  onListChange(e) {
    this.setData({
      listIndex: parseInt(e.detail.value)
    });
  },

  // 选择状态
  selectStatus(e) {
    this.setData({
      status: e.currentTarget.dataset.status
    });
  },

  // 重置表单
  reset() {
    wx.showModal({
      title: '确认重置',
      content: '确定要清空所有内容吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            imageUrl: '',
            name: '',
            note: '',
            listIndex: 0,
            status: 'want',
            tempFileID: ''
          });
        }
      }
    });
  },

  // 提交保存
  async submit() {
    // 验证必填项
    if (!this.data.name.trim()) {
      wx.showToast({
        title: '请输入商品名称',
        icon: 'none'
      });
      return;
    }

    if (this.data.lists.length === 0) {
      wx.showToast({
        title: '请先创建清单',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '保存中...' });

    try {
      const selectedList = this.data.lists[this.data.listIndex];
      
      // 添加商品到数据库
      await db.collection('items').add({
        data: {
          name: this.data.name.trim(),
          note: this.data.note.trim(),
          imageUrl: this.data.imageUrl,
          listId: selectedList._id,
          listName: selectedList.name,
          status: this.data.status,
          createTime: db.serverDate(),
          updateTime: db.serverDate()
        }
      });

      wx.hideLoading();
      wx.showToast({
        title: '保存成功',
        icon: 'success'
      });

      // 延迟跳转，让用户看到成功提示
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }, 1500);
    } catch (err) {
      wx.hideLoading();
      console.error('保存失败', err);
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      });
    }
  }
});
