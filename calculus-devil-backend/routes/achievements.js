const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

// 获取用户成就
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    
    res.json({
      achievements: user.achievements,
      totalCorrectAnswers: user.totalCorrectAnswers,
      totalGamesPlayed: user.totalGamesPlayed,
      totalWins: user.totalWins
    });
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({ error: '获取成就失败' });
  }
});

// 获取成就解锁排行榜
router.get('/leaderboard', async (req, res) => {
  try {
    const users = await User.find({})
      .select('nickname avatarUrl totalCorrectAnswers totalGamesPlayed totalWins achievements')
      .sort({ totalWins: -1, totalCorrectAnswers: -1 })
      .limit(20);
    
    const leaderboard = users.map(user => {
      // 计算已解锁成就数量
      const unlockedCount = Object.values(user.achievements).filter(a => a.unlocked).length;
      
      return {
        id: user._id,
        nickname: user.nickname || '匿名玩家',
        avatarUrl: user.avatarUrl,
        totalCorrectAnswers: user.totalCorrectAnswers,
        totalGamesPlayed: user.totalGamesPlayed,
        totalWins: user.totalWins,
        unlockedAchievements: unlockedCount
      };
    });
    
    res.json({ leaderboard });
  } catch (error) {
    console.error('Get achievement leaderboard error:', error);
    res.status(500).json({ error: '获取排行榜失败' });
  }
});

module.exports = router;