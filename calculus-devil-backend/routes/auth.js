const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');
const config = require('../config/default');

// 微信登录
router.post('/login', async (req, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: '缺少登录code' });
    }
    
    // 请求微信API获取openid
    const wxResponse = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
      params: {
        appid: config.wxAppId,
        secret: config.wxSecret,
        js_code: code,
        grant_type: 'authorization_code'
      }
    });
    
    const { openid, session_key, errcode, errmsg } = wxResponse.data;
    
    if (errcode) {
      return res.status(400).json({ error: `微信登录失败: ${errmsg}` });
    }
    
    if (!openid) {
      return res.status(400).json({ error: '微信登录失败，未获取到openid' });
    }
    
    // 查找或创建用户
    let user = await User.findOne({ openid });
    
    if (!user) {
      user = new User({
        openid,
        totalCorrectAnswers: 0,
        totalGamesPlayed: 0,
        totalWins: 0,
        achievements: {
          FIRST_WIN: { unlocked: false },
          PERFECT_ANSWER: { unlocked: false },
          HIGH_DAMAGE: { unlocked: false },
          SURVIVE_LOW: { unlocked: false },
          MASTER: { unlocked: false }
        }
      });
    }
    
    user.lastLogin = new Date();
    await user.save();
    
    // 生成JWT令牌
    const token = jwt.sign(
      { userId: user._id },
      config.jwtSecret,
      { expiresIn: config.jwtExpiration }
    );
    
    res.json({
      token,
      user: {
        id: user._id,
        totalCorrectAnswers: user.totalCorrectAnswers,
        achievements: user.achievements
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: '登录处理失败' });
  }
});

// 更新用户信息
router.post('/update-profile', async (req, res) => {
  try {
    const { nickname, avatarUrl } = req.body;
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: '无访问权限' });
    }
    
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    
    if (nickname) user.nickname = nickname;
    if (avatarUrl) user.avatarUrl = avatarUrl;
    
    await user.save();
    
    res.json({ success: true });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: '更新用户信息失败' });
  }
});

module.exports = router;