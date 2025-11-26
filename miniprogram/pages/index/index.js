// index.js
const db = wx.cloud.database();
const formatTime = date => {
  const now = new Date();
  const diff = now - date;
  const day = 24 * 60 * 60 * 1000;
  
  if (diff < day) {
    const hour = Math.floor(diff / (60 * 60 * 1000));
    if (hour === 0) {
      const minute = Math.floor(diff / (60 * 1000));
      return minute === 0 ? '刚刚' : `${minute}分钟前`;
    }
    return `${hour}小时前`;
  } else if (diff < 2 * day) {
    return '昨天';
  } else {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
  }
};

Page({
  data: {
    items: [],
    lists: [],
    currentListId: '',
    totalCount: 0,
    boughtCount: 0,
    wantCount: 0,
  },

  onLoad() {
    this.initData();
  },

  onShow() {
    this.loadData();
  },

  // 初始化数据
  async initData() {
    try {
      // 检查并创建默认清单
      const listsResult = await db.collection('lists').get();
      if (listsResult.data.length === 0) {
        // 创建默认清单
        const defaultLists = [
          { name: '想要', icon: '🟡', order: 1 },
          { name: '已买', icon: '✅', order: 2 },
          { name: '最爱', icon: '⭐', order: 3 }
        ];
        
        for (const list of defaultLists) {
          await db.collection('lists').add({
            data: {
              ...list,
              count: 0,
              createTime: db.serverDate()
            }
          });
        }
      }
      
      this.loadData();
    } catch (err) {
      console.error('初始化数据失败', err);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 加载数据
  async loadData() {
    try {
      wx.showLoading({ title: '加载中...' });
      
      // 加载清单列表
      const listsResult = await db.collection('lists')
        .orderBy('order', 'asc')
        .get();
      
      // 加载商品列表
      const query = this.data.currentListId 
        ? db.collection('items').where({ listId: this.data.currentListId })
        : db.collection('items');
      
      const itemsResult = await query
        .orderBy('createTime', 'desc')
        .limit(100)
        .get();
      
      // 处理商品数据
      const items = itemsResult.data.map(item => {
        // 找到对应的清单名称
        const list = listsResult.data.find(l => l._id === item.listId);
        return {
          ...item,
          listName: list ? list.name : '默认',
          createTime: formatTime(new Date(item.createTime))
        };
      });
      
      // 统计数据
      const allItemsResult = await db.collection('items').get();
      const allItems = allItemsResult.data;
      
      const totalCount = allItems.length;
      const boughtCount = allItems.filter(item => item.status === 'bought').length;
      const wantCount = allItems.filter(item => item.status === 'want').length;
      
      // 更新清单数量
      const lists = listsResult.data.map(list => {
        const count = allItems.filter(item => item.listId === list._id).length;
        return { ...list, count };
      });
      
      this.setData({
        items,
        lists,
        totalCount,
        boughtCount,
        wantCount
      });
      
      wx.hideLoading();
    } catch (err) {
      wx.hideLoading();
      console.error('加载数据失败', err);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 切换清单
  switchList(e) {
    const listId = e.currentTarget.dataset.id;
    this.setData({
      currentListId: listId
    });
    this.loadData();
  },

  // 跳转到搜索页
  goToSearch() {
    wx.navigateTo({
      url: '/pages/search/search'
    });
  },

  // 跳转到商品详情
  goToDetail(e) {
    const itemId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/item-detail/item-detail?id=${itemId}`
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadData().then(() => {
      wx.stopPullDownRefresh();
    });
  }
});
