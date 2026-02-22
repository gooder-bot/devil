// app.js
App({
  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 登录
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
        if (res.code) {
          wx.request({
            url: 'http://localhost:3000/api/auth/login',  // 使用实际的后端地址
            method: 'POST',
            data: {
              code: res.code
            },
            success: (res) => {
              if (res.data && res.data.token) {
                // 保存token
                wx.setStorageSync('token', res.data.token);
              } else {
                console.error('登录失败：', res);
              }
            },
            fail: (err) => {
              console.error('请求失败：', err);
            }
          });
        }
      }
    });
  },

  globalData: {
    userInfo: null
  }
});
