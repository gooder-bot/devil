const express = require('express');
const router = express.Router();
const Question = require('../models/Question');
const auth = require('../middleware/auth');

// 获取题库
router.get('/', async (req, res) => {
  try {
    const { category, difficulty, page = 1, limit = 50 } = req.query;
    
    const query = { active: true };
    if (category) query.category = category;
    if (difficulty) query.difficulty = parseInt(difficulty);
    
    const questions = await Question.find(query)
      .select('-correctRate') // 不返回正确率给客户端
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    
    const total = await Question.countDocuments(query);
    
    res.json({
      questions: questions.map(q => ({
        id: q._id,
        q: q.question,
        a: q.answer,
        o: q.options
      })),
      total
    });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ error: '获取题库失败' });
  }
});

// 提交题目反馈
router.post('/feedback', auth, async (req, res) => {
  try {
    const { questionId, feedbackType, comment } = req.body;
    
    if (!questionId || !feedbackType) {
      return res.status(400).json({ error: '缺少必要参数' });
    }
    
    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ error: '题目不存在' });
    }
    
    // 这里可以实现反馈存储逻辑
    // 简单记录到控制台
    console.log(`题目反馈: ${questionId}, 类型: ${feedbackType}, 评论: ${comment}`);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Question feedback error:', error);
    res.status(500).json({ error: '提交反馈失败' });
  }
});

// 更新题目使用统计
router.post('/update-stats', auth, async (req, res) => {
  try {
    const { questionId, isCorrect } = req.body;
    
    if (!questionId) {
      return res.status(400).json({ error: '缺少题目ID' });
    }
    
    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ error: '题目不存在' });
    }
    
    // 更新使用次数和正确率
    question.usageCount += 1;
    
    // 更新正确率 (加权平均)
    const oldCorrectCount = question.correctRate * question.usageCount;
    const newCorrectCount = oldCorrectCount + (isCorrect ? 1 : 0);
    question.correctRate = newCorrectCount / question.usageCount;
    
    await question.save();
    
    res.json({ success: true });
  } catch (error) {
    console.error('Update question stats error:', error);
    res.status(500).json({ error: '更新题目统计失败' });
  }
});

module.exports = router;