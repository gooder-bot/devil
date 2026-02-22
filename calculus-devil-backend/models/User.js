const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  openid: {
    type: String,
    required: true,
    unique: true
  },
  nickname: {
    type: String
  },
  avatarUrl: {
    type: String
  },
  totalCorrectAnswers: {
    type: Number,
    default: 0
  },
  totalGamesPlayed: {
    type: Number,
    default: 0
  },
  totalWins: {
    type: Number,
    default: 0
  },
  achievements: {
    FIRST_WIN: { 
      unlocked: { type: Boolean, default: false },
      unlockedAt: Date
    },
    PERFECT_ANSWER: { 
      unlocked: { type: Boolean, default: false },
      unlockedAt: Date
    },
    HIGH_DAMAGE: { 
      unlocked: { type: Boolean, default: false },
      unlockedAt: Date
    },
    SURVIVE_LOW: { 
      unlocked: { type: Boolean, default: false },
      unlockedAt: Date
    },
    MASTER: { 
      unlocked: { type: Boolean, default: false },
      unlockedAt: Date
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', UserSchema);