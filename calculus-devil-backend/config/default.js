module.exports = {
  // JWT配置
  jwtSecret: '你的密钥', // 建议使用随机生成的强密钥
  jwtExpiration: '7d',  // 令牌有效期，例如7天
  
  // 微信小程序配置
  wxAppId: 'wxef0217d4a17c5407', // 从project.config.json中获取的appid
  wxSecret: '你的小程序密钥'  // 需要从微信开发者平台获取
};