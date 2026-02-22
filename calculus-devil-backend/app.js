const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const config = require('./config/default');

// 路由导入
const authRoutes = require('./routes/auth');
const questionsRoutes = require('./routes/questions');
const statsRoutes = require('./routes/stats');
const achievementsRoutes = require('./routes/achievements');

const app = express();

// 中间件
app.use(express.json());
app.use(cors());

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionsRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/achievements', achievementsRoutes);

// 数据库连接
mongoose.connect('mongodb://localhost:27017/calculus-devil', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB连接成功'))
.catch(err => console.error('MongoDB连接失败:', err));

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`服务器运行在端口 ${PORT}`));