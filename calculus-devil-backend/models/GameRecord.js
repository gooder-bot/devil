const mongoose = require('mongoose');

const GameRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  result: {
    type: String,
    enum: ['win', 'lose'],
    required: true
  },
  turnCount: {
    type: Number,
    required: true
  },
  questionsAnswered: {
    type: Number,
    required: true
  },
  questionsCorrect: {
    type: Number,
    required: true
  },
  playerDamageDealt: {
    type: Number,
    required: true
  },
  enemyDamageDealt: {
    type: Number,
    required: true
  },
  maxPlayerCrit: {
    type: Number,
    default: 0
  },
  skillsUsed: [{
    skillKey: String,
    usageCount: Number
  }],
  gameVersion: {
    type: String,
    default: '1.0'
  }
});

module.exports = mongoose.model('GameRecord', GameRecordSchema);