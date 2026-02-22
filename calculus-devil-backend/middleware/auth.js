const jwt = require('jsonwebtoken');
const config = require('../config/default');

module.exports = function(req, res, next) {
  // 获取token
  const token = req.header('Authorization')?.replace('Bearer ', '');

  // 检查是否有token
  if (!token) {
    return res.status(401).json({ error: '无访问权限，请先登录' });
  }

  try {
    // 验证token
    const decoded = jwt.verify(token, config.jwtSecret);
    
    // 将用户ID添加到请求对象
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: '无效的令牌' });
  }
};