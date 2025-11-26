// search.js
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
    keyword: '',
    results: [],
    hasSearched: false,
    hotKeywords: ['口红', '大衣', '包包', '香水', '护肤品'],
    searchHistory: []
  },

  onLoad() {
    this.loadSearchHistory();
  },

  // 加载搜索历史
  loadSearchHistory() {
    try {
      const history = wx.getStorageSync('searchHistory') || [];
      this.setData({
        searchHistory: history.slice(0, 10) // 最多显示10条
      });
    } catch (err) {
      console.log('加载搜索历史失败', err);
    }
  },

  // 保存搜索历史
  saveSearchHistory(keyword) {
    try {
      let history = wx.getStorageSync('searchHistory') || [];
      
      // 如果已存在，先移除
      history = history.filter(item => item !== keyword);
      
      // 添加到开头
      history.unshift(keyword);
      
      // 最多保存20条
      history = history.slice(0, 20);
      
      wx.setStorageSync('searchHistory', history);
      this.setData({
        searchHistory: history.slice(0, 10)
      });
    } catch (err) {
      console.log('保存搜索历史失败', err);
    }
  },

  // 清空搜索历史
  clearHistory() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空搜索历史吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('searchHistory');
          this.setData({
            searchHistory: []
          });
          wx.showToast({
            title: '已清空',
            icon: 'success'
          });
        }
      }
    });
  },

  // 输入关键词
  onInput(e) {
    this.setData({
      keyword: e.detail.value
    });
  },

  // 清空输入
  clearInput() {
    this.setData({
      keyword: '',
      results: [],
      hasSearched: false
    });
  },

  // 快速搜索
  quickSearch(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({
      keyword
    });
    this.onSearch();
  },

  // 执行搜索
  async onSearch() {
    const keyword = this.data.keyword.trim();
    
    if (!keyword) {
      wx.showToast({
        title: '请输入搜索关键词',
        icon: 'none'
      });
      return;
    }

    try {
      wx.showLoading({ title: '搜索中...' });

      // 保存搜索历史
      this.saveSearchHistory(keyword);

      // 搜索商品（模糊搜索）
      const result = await db.collection('items').get();
      
      // 前端过滤（因为云数据库的正则查询可能受限）
      const items = result.data.filter(item => {
        return item.name.includes(keyword) || 
               (item.note && item.note.includes(keyword));
      });

      // 处理结果
      const results = items.map(item => ({
        ...item,
        createTime: formatTime(new Date(item.createTime))
      }));

      this.setData({
        results,
        hasSearched: true
      });

      wx.hideLoading();
    } catch (err) {
      wx.hideLoading();
      console.error('搜索失败', err);
      wx.showToast({
        title: '搜索失败',
        icon: 'none'
      });
    }
  },

  // 跳转到详情
  goToDetail(e) {
    const itemId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/item-detail/item-detail?id=${itemId}`
    });
  },

  // 返回
  goBack() {
    wx.navigateBack();
  }
});
