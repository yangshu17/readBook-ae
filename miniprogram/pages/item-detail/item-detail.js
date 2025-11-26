// item-detail.js
const db = wx.cloud.database();

const formatTime = date => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  return `${year}年${month}月${day}日 ${hour}:${minute < 10 ? '0' + minute : minute}`;
};

Page({
  data: {
    itemId: '',
    item: {}
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        itemId: options.id
      });
      this.loadItemDetail();
    }
  },

  onShow() {
    if (this.data.itemId) {
      this.loadItemDetail();
    }
  },

  // 加载商品详情
  async loadItemDetail() {
    try {
      wx.showLoading({ title: '加载中...' });

      const result = await db.collection('items')
        .doc(this.data.itemId)
        .get();

      if (result.data) {
        // 获取清单名称
        const listResult = await db.collection('lists')
          .doc(result.data.listId)
          .get();

        const item = {
          ...result.data,
          listName: listResult.data.name,
          createTime: formatTime(new Date(result.data.createTime)),
          updateTime: formatTime(new Date(result.data.updateTime))
        };

        this.setData({ item });
      }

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

  // 修改状态
  async changeStatus(e) {
    const status = e.currentTarget.dataset.status;
    
    try {
      wx.showLoading({ title: '更新中...' });

      await db.collection('items')
        .doc(this.data.itemId)
        .update({
          data: {
            status: status,
            updateTime: db.serverDate()
          }
        });

      wx.hideLoading();
      wx.showToast({
        title: '状态已更新',
        icon: 'success'
      });

      this.loadItemDetail();
    } catch (err) {
      wx.hideLoading();
      console.error('更新失败', err);
      wx.showToast({
        title: '更新失败',
        icon: 'none'
      });
    }
  },

  // 编辑商品
  editItem() {
    wx.navigateTo({
      url: `/pages/edit-item/edit-item?id=${this.data.itemId}`
    });
  },

  // 分享商品
  shareItem() {
    wx.showModal({
      title: '分享商品',
      content: '即将支持分享功能，敬请期待！',
      showCancel: false
    });
  },

  // 删除商品
  deleteItem() {
    wx.showModal({
      title: '确认删除',
      content: '删除后将无法恢复，确定要删除这个商品吗？',
      confirmText: '删除',
      confirmColor: '#FF6B9D',
      success: async (res) => {
        if (res.confirm) {
          try {
            wx.showLoading({ title: '删除中...' });

            // 如果有图片，先删除云存储中的图片
            if (this.data.item.imageUrl) {
              try {
                await wx.cloud.deleteFile({
                  fileList: [this.data.item.imageUrl]
                });
              } catch (err) {
                console.log('删除图片失败', err);
              }
            }

            // 删除数据库记录
            await db.collection('items')
              .doc(this.data.itemId)
              .remove();

            wx.hideLoading();
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });

            setTimeout(() => {
              wx.switchTab({
                url: '/pages/index/index'
              });
            }, 1500);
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

  // 分享给朋友
  onShareAppMessage() {
    return {
      title: `推荐：${this.data.item.name}`,
      path: `/pages/item-detail/item-detail?id=${this.data.itemId}`,
      imageUrl: this.data.item.imageUrl
    };
  }
});
