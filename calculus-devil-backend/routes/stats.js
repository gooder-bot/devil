const express = require('express');
const router = express.Router();
const User = require('../models/User');
const GameRecord = require('../models/GameRecord');
const auth = require('../middleware/auth');

// 获取个人统计数据
router.get('/personal', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    
    // 获取用户游戏记录
    const gameRecords = await GameRecord.find({ userId });
    
    // 计算统计数据
    const totalGames = gameRecords.length;
    const wins = gameRecords.filter(record => record.result === 'win').length;
    const winRate = totalGames > 0 ? (wins / totalGames * 100).toFixed(1) : 0;
    
    // 计算平均回合数
    const avgTurns = totalGames > 0 
      ? (gameRecords.reduce((sum, record) => sum + record.turnCount, 0) / totalGames).toFixed(1) 
      : 0;
    
    // 计算平均正确率
    let totalAnswered = 0;
    let totalCorrect = 0;
    gameRecords.forEach(record => {
      totalAnswered += record.questionsAnswered;
      totalCorrect += record.questionsCorrect;
    });
    const avgAccuracy = totalAnswered > 0 
      ? (totalCorrect / totalAnswered * 100).toFixed(1) 
      : 0;
    
    // 最高伤害
    const maxCrit = gameRecords.reduce((max, record) => 
      Math.max(max, record.maxPlayerCrit || 0), 0);
    
    res.json({
      stats: {
        totalGames,
        wins,
        winRate: `${winRate}%`,
        avgTurns,
        avgAccuracy: `${avgAccuracy}%`,
        totalCorrectAnswers: user.totalCorrectAnswers,
        maxCrit
      }
    });
  } catch (error) {
    console.error('Get personal stats error:', error);
    res.status(500).json({ error: '获取个人统计失败' });
  }
});

// 获取全局统计数据
router.get('/global', async (req, res) => {
  try {
    // 获取总用户数
    const totalUsers = await User.countDocuments();
    
    // 获取总游戏数
    const totalGames = await GameRecord.countDocuments();
    
    // 获取所有用户的平均胜率
    const userStats = await User.aggregate([
      {
        $lookup: {
          from: 'gamerecords',
          localField: '_id',
          foreignField: 'userId',
          as: 'games'
        }
      },
      {
        $project: {
          winRate: {
            $cond: [
              { $gt: [{ $size: '$games' }, 0] },
              {
                $multiply: [
                  {
                    $divide: [
                      { $size: { $filter: { input: '$games', as: 'game', cond: { $eq: ['$$game.result', 'win'] } } } },
                      { $size: '$games' }
                    ]
                  },
                  100
                ]
              },
              0
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          avgWinRate: { $avg: '$winRate' }
        }
      }
    ]);
    
    const avgWinRate = userStats.length > 0 ? userStats[0].avgWinRate.toFixed(1) : 0;
    
    res.json({
      stats: {
        totalUsers,
        totalGames,
        avgWinRate: `${avgWinRate}%`
      }
    });
  } catch (error) {
    console.error('Get personal stats error:', error);
    res.status(500).json({ error: '获取个人统计失败' });
  }
});