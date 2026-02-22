const BASE_URL = 'http://your-api-domain';

const request = (options) => {
  const token = wx.getStorageSync('token');
  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Authorization': token ? `Bearer ${token}` : '',
        ...options.header
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject(res);
        }
      },
      fail: reject
    });
  });
};

module.exports = {
  login: (code) => request({
    url: '/api/auth/login',
    method: 'POST',
    data: { code }
  }),
  
  getQuestions: () => request({
    url: '/api/questions'
  }),
  
  getPersonalStats: () => request({
    url: '/api/stats/personal'
  }),
  
  saveGameRecord: (data) => request({
    url: '/api/stats/record',
    method: 'POST',
    data
  })
};