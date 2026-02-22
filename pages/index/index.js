const myPackage = require('mp-html');

// pages/index/index.js
// --- Constants and Config (Moved inside Page or defined globally if needed) ---
const PLAYER_MAX_HP = 200;
const ENEMY_MAX_HP = 300;
const MAX_ENERGY = 5;
const CRIT_CHANCE = 0.10;
const CRIT_MULTIPLIER = 1.5;
const CONFUSION_CHANCE = 0.50;
const CONFUSION_DURATION = 3;

// --- Skill Upgrade System ---
const SKILL_UPGRADES = {
  'slash': [
    { level: 1, name: '基础斩击', damage: 30, cost: 1 },
    { level: 2, name: '强化斩击', damage: 40, cost: 1 },
    { level: 3, name: '精通斩击', damage: 50, cost: 1 }
  ],
  'preciseStrike': [
    { level: 1, name: '精准打击', damage: 20, critChance: 0.3, cost: 1 },
    { level: 2, name: '致命打击', damage: 25, critChance: 0.4, cost: 1 },
    { level: 3, name: '必杀一击', damage: 30, critChance: 0.5, cost: 1 }
  ],
  // ... 其他技能升级 ...
};

// 获取当前技能等级数据
function getSkillLevelData(skillKey, level = 1) {
  if (SKILL_UPGRADES[skillKey] && SKILL_UPGRADES[skillKey][level-1]) {
    return SKILL_UPGRADES[skillKey][level-1];
  }
  return null;
}

// --- Enemy Skills Definition ---
const ENEMY_SKILLS = {
  MAGIC_RAY: { name: "魔力射线", probability: 0.15, maxUses: 3, requires: () => true, effect: "applyMagicRay" },
  DEFENSE_STANCE: { name: "防御架势", probability: 0.2, maxUses: 2, requires: (enemy) => enemy.hp < 210, effect: "applyDefenseUp" },
  EMPOWER: { name: "整装待发", probability: 0.66, maxUses: 1, requires: (enemy) => enemy.hp < 100, effect: "applyEmpower" },
  ORIGIN_ABSORPTION: { name: "本源汲取", probability: 0.10, maxUses: 1, requires: () => true, effect: "applyOriginAbsorption" }
};

// --- Player Skills Definition ---
const PLAYER_SKILLS = {
  CHARGE_BLADE: { key: 'CHARGE_BLADE', name: "冲锋之刃", cost: 1, effect: "useChargeBlade", hitChance: 0.85, maxUses: 1000, confuseChance: 0.10, description: "对敌人造成中等伤害，有10%几率使敌人混乱" },
  PRECISION_STRIKE: { key: 'PRECISION_STRIKE', name: "精准打击", cost: 1, effect: "usePrecisionStrike", hitChance: 1.00, maxUses: 1000, confuseChance: 0.10, description: "必定命中，造成稳定伤害" },
  ICE_BLADE: { key: 'ICE_BLADE', name: "冰霜之刃", cost: 2, effect: "useIceBlade", hitChance: 0.8, maxUses: 6, description: "有几率使敌人冰冻，暂时无法行动" },
  STEALTH_BLADE: { key: 'STEALTH_BLADE', name: "潜伏之刃", cost: 2, effect: "useStealthBlade", hitChance: 0.90, maxUses: 7, description: "造成伤害并有几率使敌人失去准确度" },
  HEALING_BLADE: { key: 'HEALING_BLADE', name: "疗愈之刃", cost: 2, effect: "useHealingBlade", hitChance: 1.00, maxUses: 5, description: "恢复自身生命值并造成少量伤害" },
  ENERGY_BURST: { key: 'ENERGY_BURST', name: "能量爆发", cost: 3, effect: "useEnergyBurst", hitChance: 0.75, maxUses: 5, description: "消耗大量能量造成高额伤害" }
};

// --- Status Effects Information ---
const STATUS_EFFECTS_INFO = {
  poison: { class: "status-poison", name: "中毒" },
  frozen: { class: "status-frozen", name: "冰冻" },
  defense_up: { class: "status-defense_up", name: "磐石" },
  accuracy_down: { class: "status-accuracy_down", name: "失神" },
  empowered: { class: "status-empowered", name: "强化" },
  damage_up: { class: "status-damage_up", name: "汲取" },
  attack_down: { class: "status-attack_down", name: "虚弱" },
  confusion: { class: "status-confusion", name: "混乱" }
};

// --- Question Bank (LaTeX strings remain) ---
const questionBank = [
  { q: "某个二重函数可偏导，那么这个函数可微吗？", a: "不一定", o: ["可微", "不可微", "不一定"] },
  { q: "若函数f(x)在x=a处可导，则f(x)在x=a处一定连续", a: "正确", o: ["正确", "错误"] },
  { q: "设f(x)在区间[a,b]上连续，则f(x)在[a,b]上一定可导", a: "错误", o: ["正确", "错误"] },
  { q: "若f'(x₀)=0，则f(x)在x₀处取得极值", a: "不一定", o: ["一定", "不一定", "不可能"] },
  { q: "设f(x)=|x|，则f(x)在x=0处的导数是", a: "不存在", o: ["0", "1", "-1", "不存在"] },
  { q: "∫₀^π sin(x)dx = ?", a: "2", o: ["0", "1", "2", "π"] },
  { q: "∫₁^e (1/x)dx = ?", a: "1", o: ["0", "1", "e", "ln(e)"] },
  { q: "若f(x)=x²，则f'(3) = ?", a: "6", o: ["3", "6", "9", "x²"] },
  { q: "lim(x→0) sin(x)/x = ?", a: "1", o: ["0", "1", "∞", "不存在"] },
  { q: "若f(x)在[a,b]上连续，在(a,b)内可导，且f(a)=f(b)，则至少存在一点ξ∈(a,b)，使得f'(ξ)=?", a: "0", o: ["0", "1", "f(b)-f(a)/(b-a)", "不确定"] },
  { q: "设f(x)=e^x，则∫₀^1 f(x)dx = ?", a: "e-1", o: ["e", "e-1", "1", "ln(e)"] },
  { q: "若f(x)=sin(x)，则f''(x) = ?", a: "-sin(x)", o: ["cos(x)", "-sin(x)", "-cos(x)", "sin(x)"] },
  { q: "设f(x)在区间I上有二阶导数，且f''(x)>0，则f(x)在I上是", a: "凸函数", o: ["凸函数", "凹函数", "单调增函数", "单调减函数"] },
  { q: "若f(x)=x³-3x²+2，则f'(x) = ?", a: "3x²-6x", o: ["3x²-6x", "3x²-6", "3x-6x²", "x²-6x"] },
  { q: "∫cos²(x)dx = ?", a: "x/2+sin(2x)/4+C", o: ["sin(x)+C", "x/2+sin(2x)/4+C", "cos(x)+C", "-sin(x)+C"] },
  { q: "设f(x)=ln(x)，则f'(x) = ?", a: "1/x", o: ["1/x", "x", "ln(x)", "e^x"] },
  { q: "若f(x)=tan(x)，则f'(x) = ?", a: "sec²(x)", o: ["sec(x)", "sec²(x)", "cos²(x)", "sin(x)/cos²(x)"] },
  { q: "设f(x)=ax²+bx+c的图像过点(1,2)，(2,1)，(3,4)，则a = ?", a: "1", o: ["0", "1", "2", "3"] },
  { q: "若f(x)=x^n，则∫f(x)dx = ?", a: "x^(n+1)/(n+1)+C (n≠-1)", o: ["x^n+C", "nx^(n-1)+C", "x^(n+1)/(n+1)+C (n≠-1)", "x^(n+1)+C"] },
  { q: "设f(x)在[a,b]上连续，则∫ₐᵇf(x)dx的几何意义是", a: "f(x)的图像与x轴所围成的面积", o: ["f(x)的图像与x轴所围成的面积", "f(x)的图像的长度", "f(x)的最大值", "f(x)的平均值"] },
  // 新增题目
  { q: "设f(x)在点x₀处可导，则lim(h→0)[f(x₀+h)-f(x₀)]/h = ?", a: "f'(x₀)", o: ["f(x₀)", "f'(x₀)", "f''(x₀)", "0"] },
  { q: "若f(x)=sin(x)cos(x)，则f'(x) = ?", a: "cos²(x)-sin²(x)", o: ["2sin(x)cos(x)", "cos²(x)-sin²(x)", "cos(2x)", "-sin(2x)"] },
  { q: "∫sec²(x)dx = ?", a: "tan(x)+C", o: ["sec(x)+C", "tan(x)+C", "cot(x)+C", "sec(x)tan(x)+C"] },
  { q: "设f(x)=x·e^x，则f'(x) = ?", a: "e^x+x·e^x", o: ["e^x", "x·e^x", "e^x+x·e^x", "x·e^(x-1)"] },
  { q: "若f(x)=ln|x|，则f'(-2) = ?", a: "-1/2", o: ["1/2", "-1/2", "2", "-2"] },
  { q: "设f(x)=x²+2x+1，则f(x)的最小值是", a: "0", o: ["0", "1", "2", "4"] },
  { q: "∫₀^(π/2) sin(x)cos(x)dx = ?", a: "1/2", o: ["0", "1/2", "1", "π/4"] },
  { q: "设f(x)=e^(-x²)，则f'(x) = ?", a: "-2x·e^(-x²)", o: ["-e^(-x²)", "-2x·e^(-x²)", "2x·e^(-x²)", "-x²·e^(-x²)"] },
  { q: "若f(x)=arcsin(x)，则f'(x) = ?", a: "1/√(1-x²)", o: ["1/√(1-x²)", "-1/√(1-x²)", "1/(1+x²)", "√(1-x²)"] },
  { q: "设f(x)=x^x (x>0)，则f'(x) = ?", a: "x^x(1+ln(x))", o: ["x^(x-1)", "x·x^(x-1)", "x^x·ln(x)", "x^x(1+ln(x))"] },
  { q: "∫₀^1 x·e^x dx = ?", a: "1", o: ["e-1", "1", "e", "0"] },
  { q: "设f(x)=sin(x)/x，则lim(x→0)f(x) = ?", a: "1", o: ["0", "1", "∞", "不存在"] },
  { q: "若f(x)=x·ln(x)，则f'(1) = ?", a: "1", o: ["0", "1", "ln(1)", "不存在"] },
  { q: "设f(x)=|x-1|+|x+1|，则f(0) = ?", a: "2", o: ["0", "1", "2", "不存在"] },
  { q: "∫₀^(π/2) sin²(x)dx = ?", a: "π/4", o: ["π/2", "π/4", "1", "0"] },
  { q: "设f(x)=x³-3x+1，则f'(x) = ?", a: "3x²-3", o: ["3x²", "3x²-3", "3x²-3x", "x²-3"] },
  { q: "若f(x)=arctan(x)，则f'(x) = ?", a: "1/(1+x²)", o: ["1/√(1-x²)", "1/(1+x²)", "-1/(1+x²)", "1/x²"] },
  { q: "设f(x)=x^3·e^x，则f'(x) = ?", a: "x³·e^x+3x²·e^x", o: ["3x²·e^x", "x³·e^x", "x³·e^x+3x²·e^x", "3x²+x³·e^x"] },
  { q: "∫₀^1 x²dx = ?", a: "1/3", o: ["1/2", "1/3", "1/4", "1"] },
  { q: "设f(x)=x/(1+x²)，则f'(x) = ?", a: "(1-x²)/(1+x²)²", o: ["1/(1+x²)", "1/(1+x²)²", "(1-x²)/(1+x²)²", "-2x²/(1+x²)²"] },
  { q: "若f(x)=e^(sin(x))，则f'(x) = ?", a: "cos(x)·e^(sin(x))", o: ["e^(sin(x))", "sin(x)·e^(sin(x))", "cos(x)·e^(sin(x))", "e^(cos(x))"] },
  { q: "设f(x)=x·sin(x)，则f'(x) = ?", a: "sin(x)+x·cos(x)", o: ["cos(x)", "sin(x)+x·cos(x)", "x·sin(x)", "sin(x)-x·cos(x)"] },
  { q: "∫e^x·sin(x)dx = ?", a: "e^x(sin(x)-cos(x))/2+C", o: ["e^x·sin(x)+C", "e^x·cos(x)+C", "e^x(sin(x)-cos(x))/2+C", "e^x(sin(x)+cos(x))/2+C"] },
  { q: "设f(x)=x²+y²=1是圆的方程，则该圆的面积是", a: "π", o: ["π", "2π", "4π", "π/2"] },
  { q: "若f(x)=∫₀^x sin(t²)dt，则f'(x) = ?", a: "sin(x²)", o: ["sin(x)", "cos(x)", "sin(x²)", "cos(x²)"] },
  { q: "设f(x)=x·ln(x)-x，则f'(x) = ?", a: "ln(x)", o: ["1/x", "ln(x)", "ln(x)-1", "x/ln(x)"] },
  { q: "∫sec(x)·tan(x)dx = ?", a: "sec(x)+C", o: ["tan(x)+C", "sec(x)+C", "ln|sec(x)|+C", "ln|tan(x)|+C"] },
  { q: "设f(x)=x^(1/x)，则lim(x→∞)f(x) = ?", a: "1", o: ["0", "1", "e", "∞"] },
  { q: "若f(x)=x^2·ln(x)，则f'(x) = ?", a: "x(2ln(x)+1)", o: ["2x·ln(x)", "x²/x", "x(2ln(x)+1)", "2x+x·ln(x)"] },
  { q: "设f(x)=sin(x)+cos(x)，则f的最大值是", a: "√2", o: ["1", "√2", "2", "π/4"] }
];

// --- Utility Functions ---
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

Page({
  toggleLog: function() {
    this.setData({
        isLogExpanded: !this.data.isLogExpanded // 切换展开状态
    });
  },

  // 获取个人统计
  getPersonalStats: function() {
    wx.request({
      url: 'http://your-api-domain/api/stats/personal',
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      success: (res) => {
        this.setData({
          personalStats: res.data.stats
        });
      }
    });
  },

  // 获取题库
  getQuestions: function() {
    wx.request({
      url: 'http://your-api-domain/api/questions',
      method: 'GET',
      success: (res) => {
        this.setData({
          availableQuestions: res.data.questions
        });
      }
    });
  },

  // 保存游戏记录
  saveGameRecord: function(gameData) {
    wx.request({
      url: 'http://your-api-domain/api/stats/record',
      method: 'POST',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      data: gameData,
      success: (res) => {
        console.log('游戏记录保存成功');
      }
    });
  },
  data: {
    gameStarted: false, // Controls visibility of mode selection vs game
    player: {},
    enemy: {},
    playerSkills: [], // For WXML rendering
    currentQuestion: {
      display: '恶魔正在准备...', // Text shown in the question area
      raw: null, // The actual question object from the bank
      choices: [] // Formatted choices for WXML
    },
    battleLog: [{ type: 'system-message', message: '游戏加载中...' }],
    logScrollTop: 0, // To scroll log automatically
    isPlayerTurn: true,
    turnInProgress: false,
    gameOver: {
      show: false,
      win: false,
      title: '',
      message: ''
    },
    gameStats: {},
    inputEnabled: { // Control button states
      answerButtons: false,
      skillButtons: false,
      endTurnButton: false
    },
    turnIndicator: { // Turn indicator state
        text: '',
        show: false
    },
    // Store available questions to avoid duplicates easily
    availableQuestions: [],
  },

  /**
   * Lifecycle function--Called when page load
   */
  onLoad: function (options) {
    // 从本地存储加载成就
    const savedAchievements = wx.getStorageSync('achievements') || {};
    const achievements = {...ACHIEVEMENTS};
    
    // 更新成就解锁状态
    Object.keys(savedAchievements).forEach(id => {
      if (achievements[id]) {
        achievements[id].unlocked = savedAchievements[id].unlocked;
      }
    });
    
    // Initial setup when the page loads
    this.setData({
        gameStarted: false, // Show mode selection first
        battleLog: [{ type: 'system-message', message: '请选择模式开始游戏。' }],
        availableQuestions: [...questionBank], // Initialize available questions
        achievements: achievements,
        totalCorrectAnswers: wx.getStorageSync('totalCorrectAnswers') || 0
    });
  },

  // --- Game Flow & Turn Management ---
  startGame: function(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === 'boss') {
      this.setData({
        gameStarted: true,
        gameOver: { show: false }, // Ensure game over screen is hidden
        battleLog: [], // Clear log for new game
        availableQuestions: [...questionBank], // Reset available questions
        showTutorial: true // 显示教程
      });
      this.initializeBossBattle();
      this.showGameTutorial(); // 显示游戏教程
      this.startTurn();
    }
  },
  
  showGameTutorial: function() {
    wx.showModal({
      title: '游戏教程',
      content: '欢迎来到微积分恶魔战！\n\n1. 每回合你需要先回答一道微积分问题\n2. 回答正确可获得能量点\n3. 使用能量点释放技能攻击恶魔\n4. 注意观察状态效果和能量管理\n5. 击败恶魔获得胜利！',
      showCancel: false,
      confirmText: '开始游戏'
    });
  },

  restartGame: function() {
    // Option 1: Relaunch the page (simple, full reset)
    wx.reLaunch({
      url: '/pages/index/index',
    })
    // Option 2: Re-initialize state (might be smoother but needs careful reset)
    // this.setData({ gameStarted: false, gameOver: { show: false } });
    // this.onLoad(); // Or call a specific reset function
  },

  initializeBossBattle: function() {
    let initialPlayer = {
      hp: PLAYER_MAX_HP,
      maxHp: PLAYER_MAX_HP,
      energy: 0,
      statusEffects: {},
      skillUses: {},
      hpPercent: 100,
      hpDisplay: PLAYER_MAX_HP,
      energyPercent: 0,
    };
    let initialEnemy = {
      hp: ENEMY_MAX_HP,
      maxHp: ENEMY_MAX_HP,
      statusEffects: {},
      skillUses: {},
      hpPercent: 100,
      hpDisplay: ENEMY_MAX_HP,
      hitFlash: false, // For hit animation
      effectClass: '', // For other visual effects
    };

    // 初始化技能使用次数为0（表示尚未使用）
    for (const key in PLAYER_SKILLS) { initialPlayer.skillUses[key] = 0; }
    for (const key in ENEMY_SKILLS) { initialEnemy.skillUses[key] = 0; }

    let initialGameStats = {
      turns: 0,
      questionsAnswered: 0,
      questionsCorrect: 0,
      playerDamageDealt: 0,
      enemyDamageDealt: 0,
      playerSkillsUsed: 0,
      maxPlayerCrit: 0,
      maxEnemyCrit: 0, // Added for consistency
      accuracy: 'N/A' // Initialize accuracy display
    };

    this.setData({
      player: initialPlayer,
      enemy: initialEnemy,
      gameStats: initialGameStats,
      isPlayerTurn: true,
      turnInProgress: false,
      battleLog: [{ type: 'system-message', message: '战斗开始！' }],
      logScrollTop: 0,
      gameOver: { show: false },
      currentQuestion: { display: '恶魔正在准备...', raw: null, choices: [] },
    });

    this.updatePlayerSkillsUI(); // Update skill buttons display
    this.updateStatusEffectsUI("player");
    this.updateStatusEffectsUI("enemy");
  },

  startTurn: function() {
    if (this.data.gameOver.show) return; // Prevent actions if game is over

    const currentTurn = this.data.gameStats.turns + 1; // Increment turn count

    this.setData({
        turnInProgress: false,
        'gameStats.turns': currentTurn,
    });
    this.showTurnIndicator(this.data.isPlayerTurn ? "你的回合" : "恶魔回合");
    this.logMessage(`--- 回合 ${currentTurn} (${this.data.isPlayerTurn ? '你' : '恶魔'}) ---`, "system-message");

    const targetName = this.data.isPlayerTurn ? "player" : "enemy";

    // Apply status effects first
    let characterDiedFromStatus = false;
    if (this.data.isPlayerTurn) {
        characterDiedFromStatus = this.applyPlayerStatusEffects();
    } else {
        characterDiedFromStatus = this.applyEnemyStatusEffects();
    }

    // Check if character died from status effects BEFORE proceeding
    if (characterDiedFromStatus) {
        // Game over logic is handled within dealDamage/applyPlayerStatusEffects
        return;
    }
    
    // Refresh character data after status effects might have changed it
    const refreshedCharacter = this.data.isPlayerTurn ? this.data.player : this.data.enemy;

    // Check for turn-skipping effects (Frozen)
    if (this.hasStatus(refreshedCharacter, "frozen")) {
        if (this.data.isPlayerTurn) {
             // Need to decrement duration even if turn is skipped
             this.decrementStatusDurations(this.data.player);
             this.endPlayerTurn();
        } else {
            this.decrementStatusDurations(this.data.enemy);
            this.endEnemyTurn();
        }
    } else {
        // Proceed with turn actions
        if (this.data.isPlayerTurn) {
            this.presentQuestion();
            this.enableActionInput(true, 'answer'); // Enable answer buttons
            this.enableActionInput(true, 'skill'); // Enable skills at the start of the turn
            this.enableActionInput(false, 'endTurn'); // Keep end turn disabled
        } else { // Enemy turn
            this.enableActionInput(false); // Disable all player input
            setTimeout(() => this.enemyDecision(), 1500); // Delay enemy action
        }
    }
  },

  endPlayerTurn: function() {
    if (this.data.gameOver.show) return;
    this.enableActionInput(false); // Disable all inputs
    this.decrementStatusDurations(this.data.player); // Decrement player status durations
    this.setData({ isPlayerTurn: false });
    setTimeout(() => this.startTurn(), 1500); // Delay before enemy turn starts
  },

  // Specific function for the "End Turn" button click
  endPlayerTurnAction: function() {
      if (this.data.isPlayerTurn && !this.data.turnInProgress && this.data.inputEnabled.endTurnButton) {
          this.logMessage("你选择结束回合。", "player-action");
          this.setData({ turnInProgress: true });
          this.enableActionInput(false); // Disable all buttons
          this.endPlayerTurn(); // Proceed to end the turn
      }
  },

  endEnemyTurn: function() {
    if (this.data.gameOver.show) return;
    this.decrementStatusDurations(this.data.enemy); // Decrement enemy status durations
    this.setData({ isPlayerTurn: true });
    setTimeout(() => this.startTurn(), 1000); // Delay before player turn starts
  },

  enableActionInput: function(enable, type = 'all') {
    let updates = {};
    if (type === 'all' || type === 'answer') {
        updates['inputEnabled.answerButtons'] = enable;
    }
    if (type === 'all' || type === 'skill') {
        updates['inputEnabled.skillButtons'] = enable;
        // Also update the individual skill disabled states based on energy/uses
        if (enable) {
            this.updatePlayerSkillsUI();
        } else {
            // If disabling all skills, force disable them in the UI data
            let skills = this.data.playerSkills.map(s => ({ ...s, disabled: true }));
            updates['playerSkills'] = skills;
        }
    }
    if (type === 'all' || type === 'endTurn') {
        updates['inputEnabled.endTurnButton'] = enable;
    }
    this.setData(updates);
  },

  // --- Question & Answer Logic ---
  presentQuestion: function() {
    let bank = this.data.availableQuestions;
    if (bank.length === 0) {
        // 重新填充题库
        this.setData({
            availableQuestions: [...questionBank]
        });
        bank = [...questionBank];
        this.logMessage("恶魔从记忆中找回了更多问题！", "system-message");
    }

    const index = Math.floor(Math.random() * bank.length);
    const question = bank[index];
    // Remove question from available pool for this game instance
    bank.splice(index, 1);

    // 修改这部分代码，确保正确答案只出现一次
    // 检查选项中是否已包含正确答案
    let choicesRaw = [];
    if (question.o.includes(question.a)) {
        // 如果选项中已包含正确答案，直接使用选项数组
        choicesRaw = [...question.o];
    } else {
        // 如果选项中不包含正确答案，则添加正确答案
        choicesRaw = [...question.o, question.a];
    }
    
    choicesRaw.sort(() => Math.random() - 0.5); // Shuffle choices

    const choicesFormatted = choicesRaw.map(choiceText => ({
        text: choiceText, // Keep LaTeX string
        isCorrect: choiceText === question.a
    }));

    this.setData({
      currentQuestion: {
        display: `恶魔提问：${question.q}`, // Display LaTeX string
        raw: question,
        choices: choicesFormatted
      },
      availableQuestions: bank // Update the reduced bank
    });
    // Note: No MathJax rendering call here
  },

  handleAnswer: function(e) {
    if (!this.data.inputEnabled.answerButtons) return; // Prevent double clicks

    const isCorrect = e.currentTarget.dataset.correct;
    this.enableActionInput(false, 'answer'); // Disable answer buttons after selection

    let stats = this.data.gameStats;
    stats.questionsAnswered++;

    if (isCorrect) {
      stats.questionsCorrect++;
      this.setData({
          'currentQuestion.display': "回答正确！请选择行动...",
          'gameStats.questionsCorrect': stats.questionsCorrect,
          'gameStats.questionsAnswered': stats.questionsAnswered,
      });
      this.logMessage("你回答正确！获得1点能量。", "player-action");
      let newEnergy = Math.min(MAX_ENERGY, this.data.player.energy + 1);
      this.setData({ 'player.energy': newEnergy });
      this.updateEnergyUI(); // Updates bar and skill button states
      this.enableActionInput(true, 'skill'); // Enable skills
      this.enableActionInput(true, 'endTurn'); // Enable end turn button
    } else {
      this.setData({
          'currentQuestion.display': "回答错误！失去行动机会。",
          'gameStats.questionsAnswered': stats.questionsAnswered,
          turnInProgress: true // Prevent further actions this turn
      });
      this.logMessage("你回答错误！", "player-action");
      setTimeout(() => this.endPlayerTurn(), 1500); // End turn after a delay
    }
    // Update accuracy stat display
    this.updateAccuracyStat();
  },

  updateAccuracyStat: function() {
      const stats = this.data.gameStats;
      const accuracy = stats.questionsAnswered > 0
          ? ((stats.questionsCorrect / stats.questionsAnswered) * 100).toFixed(1) + '%'
          : 'N/A';
      this.setData({ 'gameStats.accuracy': accuracy });
  },

  // --- Player Skills ---
  updatePlayerSkillsUI: function() {
    // Updates the this.data.playerSkills array used by WXML
    const player = this.data.player;
    const skillsData = Object.values(PLAYER_SKILLS).map(skillInfo => {
      const currentUses = player.skillUses[skillInfo.key] || 0;
      const maxUses = skillInfo.maxUses;
      const hasEnoughUses = (maxUses === Infinity || currentUses < maxUses);
      const canAfford = player.energy >= skillInfo.cost;
      const isDisabled = !canAfford || !hasEnoughUses || !this.data.inputEnabled.skillButtons;

      return {
        ...skillInfo, // 这里会包含原始的maxUses值（Infinity）
        uses: currentUses, // 不再特殊处理无限次技能的uses
        disabled: isDisabled
      };
    });
    this.setData({ playerSkills: skillsData });
  },

  usePlayerSkill: function(e) {
    if (this.data.gameOver.show || !this.data.isPlayerTurn || this.data.turnInProgress) return;

    const skillKey = e.currentTarget.dataset.skillKey;
    const skill = PLAYER_SKILLS[skillKey];
    const player = this.data.player;
    const currentUses = player.skillUses[skillKey] || 0;

    // Double check energy and uses (though button should be disabled)
    if (player.energy < skill.cost) { this.logMessage("能量不足！", "system-message"); return; }
    if (skill.maxUses !== Infinity && currentUses >= skill.maxUses) { this.logMessage(`${skill.name} 使用次数已达上限！`, "system-message"); return; }

    this.setData({ turnInProgress: true }); // Mark turn as busy
    this.enableActionInput(false); // Disable all inputs

    const newEnergy = player.energy - skill.cost; // Deduct energy
    const newSkillsUsed = this.data.gameStats.playerSkillsUsed + 1;
    
    // 只对有限次数的技能增加使用次数
    let skillUses = this.data.player.skillUses;
    if (skill.maxUses !== Infinity) {
      skillUses[skillKey] = (skillUses[skillKey] || 0) + 1;
      
      if (skillUses[skillKey] >= skill.maxUses) {
        this.logMessage(`${skill.name}已达到最大使用次数！`, "system-message");
      }
    }
    // 对于无限次技能，不修改 skillUses

    this.setData({
        'player.energy': newEnergy,
        'gameStats.playerSkillsUsed': newSkillsUsed,
        'player.skillUses': skillUses
    });
    this.updateEnergyUI(); // Update energy bar and potentially re-evaluate skill buttons

    this.logMessage(`你尝试使用 ${skill.name}！`, "player-action");

    // --- Accuracy Check ---
    let effectiveHitChance = skill.hitChance;
    if (this.hasStatus(player, 'accuracy_down')) {
         effectiveHitChance *= 0.5;
         this.logMessage("你的命中率降低了！", "player-action status-message");
    }
    const hitRoll = Math.random();

    if (hitRoll < effectiveHitChance) {
      this.logMessage(`${skill.name} 命中！`, "player-action");
      // Execute the skill's effect function
      this[skill.effect](); // Calls function like this.useChargeBlade()

      // --- Confusion Check (Apply AFTER main effect) ---
      if (skill.confuseChance && Math.random() < skill.confuseChance) {
          this.logMessage(`你的攻击使恶魔陷入了混乱！`, "player-action status-message");
          this.applyStatus('enemy', 'confusion', CONFUSION_DURATION);
          // No need to update UI here, applyStatus does it if needed
      }

    } else {
      this.logMessage(`${skill.name} 未命中！`, "player-action miss-message");
      // Add visual miss indicator if desired (e.g., using setData to show a temporary text)
      // this.showMissIndicator('enemy'); // Implement this function if needed
    }

    this.updatePlayerSkillsUI(); // Update button states (e.g., uses count, disabled state)
    setTimeout(() => this.endPlayerTurn(), 1500); // End the player's turn after a delay
  },

  // --- Individual Player Skill Effects ---
  // Note: These functions now modify this.data and use this.setData
  useIceBlade: function() {
    const damage = rand(20, 29);
    this.dealDamage('enemy', damage, 'player');
    this.applyStatus('enemy', "frozen", 3);
    this.triggerEffectAnimation('enemy', 'ice-effect'); // Simple class-based animation trigger
  },
  useChargeBlade: function() {
    const damage = rand(20, 32);
    this.dealDamage('enemy', damage, 'player');
    this.triggerEffectAnimation('player', 'charge-effect');
    this.triggerHitFlash('enemy');
  },
  useStealthBlade: function() {
    const damage = rand(20, 29);
    this.dealDamage('enemy', damage, 'player');
    this.logMessage("恶魔的命中率降低了！", "player-action status-message");
    this.applyStatus('enemy', "accuracy_down", 5);
    this.triggerEffectAnimation('player', 'stealth-effect');
  },
  useHealingBlade: function() {
    const heal = 60;
    const damage = rand(11, 20);
    this.logMessage(`你回复了 ${heal} 点生命！`, "player-action heal-message");
    this.healDamage('player', heal);
    this.dealDamage('enemy', damage, 'player');
    this.triggerEffectAnimation('player', 'heal-effect');
    this.triggerHitFlash('enemy');
  },
  usePrecisionStrike: function() {
      const damage = rand(13, 26);
      this.logMessage("精准打击准确命中了恶魔！", "player-action status-message");
      this.dealDamage('enemy', damage, 'player');
      this.triggerEffectAnimation('player', 'precision-effect');
      this.triggerHitFlash('enemy');
  },
  useEnergyBurst: function() {
      const damage = rand(50, 88);
      this.dealDamage('enemy', damage, 'player');
      this.triggerEffectAnimation('player', 'burst-effect');
      this.triggerHitFlash('enemy');
      // Screen shake is harder, maybe skip or use a simple vibration
      // wx.vibrateShort(); // Simple feedback
  },

  // --- Enemy AI & Skills ---
  enemyDecision: function() {
    if (this.data.gameOver.show) return;
    this.setData({ turnInProgress: true });

    const enemy = this.data.enemy;

    // --- Confusion Check ---
    if (this.hasStatus(enemy, 'confusion')) {
        this.logMessage("恶魔因混乱而犹豫不决！", "enemy-action confusion-message");
        this.triggerEffectAnimation('enemy', 'confusion-effect');

        if (Math.random() < CONFUSION_CHANCE) {
            this.logMessage("恶魔在混乱中攻击了自己！", "enemy-action confusion-message");
            const selfDamage = rand(15, 25);
            this.dealDamage('enemy', selfDamage, 'enemy'); // Attacker is also enemy
            setTimeout(() => this.endEnemyTurn(), 1500);
            return; // Skip normal action
        } else {
             this.logMessage("恶魔摆脱了混乱的影响！", "enemy-action confusion-message");
        }
    }

    // --- Normal Skill/Attack Logic ---
    let skillToUse = null;
    let availableSkills = [];

    for (const key in ENEMY_SKILLS) {
        const skill = ENEMY_SKILLS[key];
        const uses = enemy.skillUses[key] || 0;
        if (uses < skill.maxUses && skill.requires(enemy)) {
            availableSkills.push({ key: key, probability: skill.probability });
        }
    }

    const randomRoll = Math.random();
    let cumulativeProb = 0;
    for (const availableSkill of availableSkills) {
        cumulativeProb += availableSkill.probability;
        if (randomRoll < cumulativeProb) {
            skillToUse = availableSkill.key;
            break;
        }
    }

    if (skillToUse) {
      const skill = ENEMY_SKILLS[skillToUse];
      this.logMessage(`恶魔使用了 ${skill.name}！`, "enemy-action");
      const newUseCount = (enemy.skillUses[skillToUse] || 0) + 1;
      this.setData({ [`enemy.skillUses.${skillToUse}`]: newUseCount }); // Update use count
      this[skill.effect](); // Call the skill's effect function
      setTimeout(() => this.endEnemyTurn(), 1500);
    } else {
      this.enemyNormalAttack();
      setTimeout(() => this.endEnemyTurn(), 1500);
    }
  },

  enemyNormalAttack: function() {
    if (this.data.gameOver.show) return;

    this.logMessage("恶魔发动了普通攻击！", "enemy-action");
    let hitChance = 0.7;
    const enemy = this.data.enemy;

    if (this.hasStatus(enemy, "accuracy_down")) {
        hitChance *= 0.2;
        this.logMessage("恶魔的攻击因命中降低而变得不稳定！", "enemy-action status-message");
    }

    const hitRoll = Math.random();
    if (hitRoll < hitChance) {
      let damage = rand(15, 25);
      this.dealDamage('player', damage, 'enemy');
      // Trigger simple animation (e.g., slight move or flash)
      this.triggerHitFlash('player');
      // Could add a slight enemy movement animation via class toggle if desired
    } else {
      this.logMessage("攻击未命中！", "enemy-action miss-message");
      // this.showMissIndicator('player'); // Implement if needed
    }
  },

  // --- Enemy Skill Effects ---
  applyMagicRay: function() {
    const damage = rand(10, 15);
    this.dealDamage('player', damage, 'enemy');
    this.logMessage("你中毒了！", "enemy-action status-message");
    this.applyStatus('player', "poison", 3);
    this.triggerEffectAnimation('player', 'poison-effect'); // Add if you have a style for it
  },
  applyDefenseUp: function() {
    this.logMessage("恶魔加强了防御，短时间获得了超高免伤！", "enemy-action status-message");
    this.applyStatus('enemy', "defense_up", 4);
    this.triggerEffectAnimation('enemy', 'defense-effect'); // Add if you have a style for it
  },
  applyEmpower: function() {
    const heal = 70;
    this.logMessage(`[限定技] 恶魔献祭生命本源，回复了 ${heal} 点生命并强化了下次攻击！`, "enemy-action status-message heal-message");
    this.healDamage('enemy', heal);
    this.applyStatus('enemy', "empowered", Infinity);
    this.triggerEffectAnimation('enemy', 'empower-effect'); // Add if you have a style for it
  },
  applyOriginAbsorption: function() {
    this.logMessage("恶魔汲取了你的部分本源力量，获得伤害提升，且你的攻击降低！", "enemy-action status-message");
    this.applyStatus('enemy', "damage_up", 5);
    this.applyStatus('player', "attack_down", 5);
    this.triggerEffectAnimation('enemy', 'absorb-effect'); // Add if you have styles
    this.triggerEffectAnimation('player', 'absorb-effect-target');
  },


  // --- Damage & Healing ---
  // Returns true if the target died from this damage
  dealDamage: function(targetKey, amount, attackerKey) {
      if (this.data.gameOver.show) return false;

      const targetCharacter = this.data[targetKey];
      const attackerCharacter = this.data[attackerKey]; // Can be null for status effects
      let baseDamage = amount;
      let isCrit = false;
      let logPrefix = "";
      let logClass = "damage-message";
      let targetDied = false;

      // 1. Determine Attacker/Target and Log Prefix/Class
      const targetDisplayName = targetKey === 'player' ? '你' : '恶魔';
      if (attackerKey === 'player') { logPrefix = `你对恶魔`; logClass = "player-action damage-message"; }
      else if (attackerKey === 'enemy' && targetKey === 'player') { logPrefix = `恶魔对你`; logClass = "enemy-action damage-message"; }
      else if (attackerKey === 'enemy' && targetKey === 'enemy') { logPrefix = `恶魔对自己`; logClass = "enemy-action damage-message confusion-message"; }
      else if (attackerKey === 'status') { logPrefix = `${STATUS_EFFECTS_INFO.poison.name || '状态效果'}对${targetDisplayName}`; logClass = "status-message damage-message"; }

      // 2. Critical Hit Check
      if (attackerCharacter && attackerKey !== 'status' && attackerKey !== targetKey && Math.random() < CRIT_CHANCE) {
          isCrit = true;
          baseDamage = Math.floor(baseDamage * CRIT_MULTIPLIER);
          if (attackerKey === 'player') this.setData({'gameStats.maxPlayerCrit': Math.max(this.data.gameStats.maxPlayerCrit, baseDamage)});
          // else this.setData({'gameStats.maxEnemyCrit': Math.max(this.data.gameStats.maxEnemyCrit, baseDamage)}); // Track enemy crit if needed
      }

      let modifiedDamage = baseDamage;

      // 3. Apply Attacker Bonuses
      if (attackerCharacter) {
          if (attackerKey === 'enemy' && this.hasStatus(attackerCharacter, 'empowered')) {
              modifiedDamage *= 2.66;
              this.removeStatus('enemy', 'empowered'); // Remove status after use
              this.logMessage("恶魔消耗了强化效果！", "enemy-action status-message");
          }
          if (this.hasStatus(attackerCharacter, 'damage_up')) {
              modifiedDamage *= 1.22;
          }
          if (attackerKey === 'player' && this.hasStatus(attackerCharacter, 'attack_down')) {
              modifiedDamage *= 0.83;
              this.logMessage("你的攻击力降低了！", "player-action status-message");
          }
      }

      // 4. Apply Target Reductions
      if (this.hasStatus(targetCharacter, 'defense_up')) {
          modifiedDamage *= 0.09;
          this.logMessage(`${targetDisplayName}的防御提升减免了大量伤害！`, `${targetKey}-action status-message`);
      }

      // 5. Calculate Final Damage
      const finalDamage = Math.max(1, Math.floor(modifiedDamage));

      // 6. Log the Damage Event
      const critIndicator = isCrit ? ' (暴击!)' : ''; // Use <text> for potential styling
      this.logMessage(`${logPrefix}造成了 ${finalDamage} 点伤害！${critIndicator}`, logClass);

      // 7. Apply Damage to HP
      const newHp = Math.max(0, targetCharacter.hp - finalDamage);
      this.updateHpUI(targetKey, newHp); // Update HP bar and text

      // 8. Lifesteal Check
      if (attackerKey === 'enemy' && attackerCharacter && this.hasStatus(attackerCharacter, 'damage_up') && finalDamage > 0 && targetKey === 'player') {
          const lifestealAmount = Math.floor(finalDamage * 0.42);
          if (lifestealAmount > 0) {
              this.logMessage(`恶魔通过本源汲取回复了 ${lifestealAmount} 点生命！`, "enemy-action heal-message");
              this.healDamage('enemy', lifestealAmount);
          }
      }

      // 9. Track Damage Stats
      if (attackerKey === 'player') this.setData({'gameStats.playerDamageDealt': this.data.gameStats.playerDamageDealt + finalDamage});
      else if (attackerKey === 'enemy' && targetKey === 'player') this.setData({'gameStats.enemyDamageDealt': this.data.gameStats.enemyDamageDealt + finalDamage});

      // 10. Critical Hit Animation / Hit Flash
      if (isCrit) {
          this.triggerCritShake(targetKey); // Implement this if desired
      }
      this.triggerHitFlash(targetKey); // Always trigger hit flash on damage

      // 11. Check for Game Over
      if (newHp <= 0) {
          targetDied = true;
          this.gameOver(targetKey === "enemy"); // Player wins if enemy died
      }
      return targetDied; // Return death status
  },

  healDamage: function(targetKey, amount) {
    if (this.data.gameOver.show) return;
    const targetCharacter = this.data[targetKey];
    const newHp = Math.min(targetCharacter.maxHp, targetCharacter.hp + amount);
    this.updateHpUI(targetKey, newHp);
  },

  // --- Status Effects Logic ---
applyStatus: function(targetKey, effectName, duration) {
    const targetCharacter = this.data[targetKey];
    const targetDisplayName = targetKey === 'player' ? "你" : "恶魔";
    const effectInfo = STATUS_EFFECTS_INFO[effectName];
    const currentEffect = targetCharacter.statusEffects[effectName];

    // Apply or refresh duration
    if (!currentEffect || duration === Infinity || duration > currentEffect.duration) {
         let newStatus = { duration: duration, name: effectInfo?.name || effectName, class: effectInfo?.class || '' };
         let updatePath = `.${effectName}`; // Path relative to statusEffects
         this.setData({
             [`${targetKey}.statusEffects${updatePath}`]: newStatus
         });
         this.logMessage(`${targetDisplayName}受到了 ${effectInfo?.name || effectName} 效果！`, "system-message status-message");
         this.updateStatusEffectsUI(targetKey); // Update UI immediately
    } else if (currentEffect && duration < currentEffect.duration && duration !== Infinity) {
        this.setData({
             [`${targetKey}.statusEffects.${effectName}.duration`]: duration
         });
        // Optionally log duration reduction
        this.updateStatusEffectsUI(targetKey); // Update UI immediately
    }
  },
  
  // 添加状态效果
  addStatusEffect: function(characterKey, statusType, duration, value = null) {
    if (!this.data[characterKey]) return;
    
    let statusEffects = {...this.data[characterKey].statusEffects};
    
    // 如果已存在该状态，更新持续时间（取较长的）
    if (statusEffects[statusType]) {
      statusEffects[statusType] = {
        ...statusEffects[statusType],
        duration: Math.max(statusEffects[statusType].duration, duration),
        value: value !== null ? value : statusEffects[statusType].value
      };
    } else {
      // 添加新状态
      statusEffects[statusType] = {
        type: statusType,
        duration: duration,
        value: value
      };
    }
    
    this.setData({
      [`${characterKey}.statusEffects`]: statusEffects
    });
    
    // 更新UI
    this.updateStatusEffectsUI(characterKey);
    
    // 记录日志
    const targetName = characterKey === 'player' ? '你' : '恶魔';
    const statusName = STATUS_EFFECTS_INFO[statusType].name;
    this.logMessage(`${targetName}获得了${statusName}状态，持续${duration}回合`, `${characterKey}-action status-message`);
  },

  removeStatus: function(targetKey, effectName) {
    const targetCharacter = this.data[targetKey];
    const targetDisplayName = targetKey === 'player' ? "你" : "恶魔";
    const effectInfo = STATUS_EFFECTS_INFO[effectName];
    if (targetCharacter.statusEffects[effectName]) {
        this.logMessage(`${targetDisplayName}的 ${effectInfo?.name || effectName} 效果消失了。`, "system-message status-message");
        // Create a copy, delete the key, then setData
        let statusEffectsCopy = { ...targetCharacter.statusEffects };
        delete statusEffectsCopy[effectName];
        this.setData({
            [`${targetKey}.statusEffects`]: statusEffectsCopy
        });
        // No UI update needed here, handled by decrementStatusDurations or specific actions
        return true; // Indicate status was removed
    }
    return false; // Indicate status was not found
  },

  hasStatus: function(character, statusType) {
    if (!character || !character.statusEffects) return false;
    return character.statusEffects[statusType] && character.statusEffects[statusType].duration > 0;
  },

  decrementStatusDurations: function(character) {
    if (!character || !character.statusEffects) return;
    
    let statusEffects = {...character.statusEffects};
    let changed = false;
    
    for (const statusKey in statusEffects) {
      if (statusEffects[statusKey].duration !== Infinity && statusEffects[statusKey].duration > 0) {
        statusEffects[statusKey].duration--;
        changed = true;
        
        if (statusEffects[statusKey].duration === 0) {
          const characterType = character === this.data.player ? 'player' : 'enemy';
          const targetName = characterType === 'player' ? '你' : '恶魔';
          const statusName = STATUS_EFFECTS_INFO[statusKey].name;
          this.logMessage(`${targetName}的${statusName}效果已结束`, `${characterType}-action status-message`);
          delete statusEffects[statusKey];
        }
      }
    }
    
    if (changed) {
      const characterType = character === this.data.player ? 'player' : 'enemy';
      this.setData({
        [`${characterType}.statusEffects`]: statusEffects
      });
      this.updateStatusEffectsUI(characterType);
    }
  },
  
  // 优化状态效果处理
  processStatusEffects: function(characterKey) {
    if (this.data.gameOver.show) return;
    
    const character = this.data[characterKey];
    if (!character || !character.statusEffects) return;
    
    let statusEffects = {...character.statusEffects};
    let statusChanged = false;
    
    // 处理状态效果
    for (const statusKey in statusEffects) {
      const status = statusEffects[statusKey];
      
      // 跳过无限持续的效果
      if (status.duration === Infinity) continue;
      
      // 减少持续时间
      if (status.duration > 0) {
        statusEffects[statusKey] = {...status, duration: status.duration - 1};
        statusChanged = true;
      }
      
      // 处理状态效果结束
      if (statusEffects[statusKey].duration === 0) {
        this.logMessage(`${characterKey === 'player' ? '你' : '恶魔'}的${STATUS_EFFECTS_INFO[statusKey].name}效果已结束`, 
                      `${characterKey}-action status-message`);
        delete statusEffects[statusKey];
      }
    }
    
    // 更新状态效果
    if (statusChanged) {
      this.setData({
        [`${characterKey}.statusEffects`]: statusEffects
      });
      this.updateStatusEffectsUI(characterKey);
    }
  },

  // Apply effects at the start of the character's turn
  // Returns true if character died from status effects
  applyPlayerStatusEffects: function() {
      let died = false;
      if (this.hasStatus(this.data.player, "poison")) {
        const poisonDamage = rand(2, 8);
        // dealDamage handles logging and returns true if target dies
        died = this.dealDamage('player', poisonDamage, 'status');
      }
      // Add other start-of-turn player effects here if needed
      return died;
  },
  applyEnemyStatusEffects: function() {
      // Add start-of-turn enemy effects here (e.g., regeneration)
      // Example:
      // if (this.hasStatus(this.data.enemy, "regen")) {
      //    const healAmount = 5;
      //    this.healDamage('enemy', healAmount);
      //    this.logMessage("恶魔回复了生命。", "enemy-action heal-message");
      // }
      return false; // Return true if enemy died from status
  },

  // --- UI Update Helpers ---
  logMessage: function(message, type = "system-message") {
    // 添加新日志
    const newLog = { type, message };
    const battleLog = [...this.data.battleLog, newLog];
    
    // 限制日志数量，避免过多日志导致性能问题
    if (battleLog.length > 100) {
      battleLog.shift(); // 移除最旧的日志
    }
    
    this.setData({
      battleLog: battleLog
    });
    
    // 使用nextTick确保日志更新后再滚动
    wx.nextTick(() => {
      // 计算新的scrollTop值
      const query = wx.createSelectorQuery();
      query.select('.battle-log').boundingClientRect();
      query.exec(res => {
        if (res[0] && res[0].height) {
          this.setData({
            logScrollTop: res[0].height * 2 // 确保滚动到底部
          });
        }
      });
    });
  },

  showTurnIndicator: function(text) {
      this.setData({ 'turnIndicator.text': text, 'turnIndicator.show': true });
      setTimeout(() => {
          this.setData({ 'turnIndicator.show': false });
      }, 2000); // Duration the indicator is shown
  },

  updateHpUI: function(targetKey, newHp) {
    const target = this.data[targetKey];
    const oldHp = target.hp;
    
    // 如果HP没有变化，不进行更新
    if (oldHp === newHp) return;
    
    // 计算新的百分比和显示值
    const hpPercent = Math.max(0, Math.min(100, (newHp / target.maxHp) * 100));
    
    // 使用单次setData更新多个属性
    const updates = {
      [`${targetKey}.hp`]: newHp,
      [`${targetKey}.hpPercent`]: hpPercent,
      [`${targetKey}.hpDisplay`]: newHp
    };
    
    this.setData(updates);
  },

  updateEnergyUI: function() {
    const player = this.data.player;
    if (!player) return;
    
    // 确保能量百分比是有效的数字
    const energyPercent = player.energy && player.maxEnergy 
      ? Math.min(100, Math.max(0, (player.energy / player.maxEnergy) * 100)) 
      : 0;
    
    this.setData({
      'player.energyPercent': energyPercent
    });
    
    // 更新技能按钮状态
    this.updatePlayerSkillsUI();
  },

  updateStatusEffectsUI: function(targetKey) {
    if (!this.data[targetKey]) return;
    
    const statusEffects = this.data[targetKey].statusEffects;
    let statusClasses = [];
    let statusTexts = [];
    
    for (const statusKey in statusEffects) {
      if (statusEffects[statusKey].duration > 0) {
        const statusInfo = STATUS_EFFECTS_INFO[statusKey];
        if (statusInfo) {
          statusClasses.push(statusInfo.class);
          statusTexts.push(`${statusInfo.name}(${statusEffects[statusKey].duration})`);
        }
      }
    }
    
    this.setData({
      [`${targetKey}.statusClass`]: statusClasses.join(' '),
      [`${targetKey}.statusText`]: statusTexts.join(', ')
    });
  },

  // --- Visual Effect Triggers ---
  triggerHitFlash: function(targetKey) {
      this.setData({ [`${targetKey}.hitFlash`]: true });
      setTimeout(() => {
          this.setData({ [`${targetKey}.hitFlash`]: false });
      }, 300); // Duration of the flash
  },

  triggerEffectAnimation: function(targetKey, effectClass) {
      // Apply a class for a short duration for visual feedback
      this.setData({ [`${targetKey}.effectClass`]: effectClass });
      setTimeout(() => {
          this.setData({ [`${targetKey}.effectClass`]: '' });
      }, 600); // Duration of the effect animation class
  },

  triggerCritShake: function(targetKey) {
      // Crit shake is harder to implement smoothly without JS animations.
      // Could potentially apply a shake class to the container.
      console.log(`Crit shake triggered for ${targetKey}`);
      // Example: this.setData({ critShakeActive: true }); setTimeout(()=>this.setData({ critShakeActive: false }), 400);
      // Then apply .crit-shake class in WXML based on critShakeActive
  },

  // --- Game Over ---
  gameOver: function(playerWon) {
    // 停止所有进行中的动画和计时器
    clearTimeout(this.turnTimer);
    clearTimeout(this.enemyActionTimer);
    
    // 准备游戏统计数据
    const stats = this.data.gameStats;
    const turnCount = stats.turns || 0;
    const correctAnswers = stats.questionsCorrect || 0;
    const totalQuestions = stats.questionsAnswered || 0;
    const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
    
    let title, message;
    if (playerWon) {
      title = "胜利！";
      message = `你成功击败了微积分恶魔！\n\n游戏统计:\n回合数: ${turnCount}\n正确率: ${accuracy}% (${correctAnswers}/${totalQuestions})\n造成伤害: ${stats.playerDamageDealt || 0}\n最高暴击: ${stats.maxPlayerCrit || 0}`;
    } else {
      title = "失败！";
      message = `你被微积分恶魔击败了...\n\n游戏统计:\n回合数: ${turnCount}\n正确率: ${accuracy}% (${correctAnswers}/${totalQuestions})\n造成伤害: ${stats.playerDamageDealt || 0}\n受到伤害: ${stats.enemyDamageDealt || 0}`;
    }
    
    this.setData({
      'gameOver.show': true,
      'gameOver.win': playerWon,
      'gameOver.title': title,
      'gameOver.message': message,
      turnInProgress: false,
      'inputEnabled.skillButtons': false,
      'inputEnabled.answerButtons': false,
      'inputEnabled.endTurnButton': false,
      'gameStats.playerWon': playerWon
    });
    
    // 记录游戏结果
    this.logMessage(playerWon ? "你击败了微积分恶魔！" : "你被微积分恶魔击败了...", "system-message");
    
    // 检查成就
    this.checkAchievements();
    
    // 游戏结束时删除存档
    wx.removeStorageSync('savedGame');
  },
  
  // --- 游戏存档系统 ---
  saveGame: function() {
    if (this.data.gameOver.show) return; // 游戏结束不保存
    
    const gameData = {
      player: this.data.player,
      enemy: this.data.enemy,
      isPlayerTurn: this.data.isPlayerTurn,
      battleLog: this.data.battleLog,
      gameStats: this.data.gameStats,
      availableQuestions: this.data.availableQuestions,
      difficultyLevel: this.data.difficultyLevel,
      saveTime: new Date().toLocaleString()
    };
    
    wx.setStorageSync('savedGame', gameData);
    
    wx.showToast({
      title: '游戏已保存',
      icon: 'success',
      duration: 1500
    });
  },

  // 加载游戏进度
  loadGame: function() {
    const savedGame = wx.getStorageSync('savedGame');
    if (!savedGame) {
      wx.showToast({
        title: '没有存档',
        icon: 'none',
        duration: 1500
      });
      return;
    }
    
    this.setData({
      gameStarted: true,
      gameOver: { show: false },
      player: savedGame.player,
      enemy: savedGame.enemy,
      isPlayerTurn: savedGame.isPlayerTurn,
      battleLog: savedGame.battleLog,
      gameStats: savedGame.gameStats,
      availableQuestions: savedGame.availableQuestions,
      difficultyLevel: savedGame.difficultyLevel,
      inputEnabled: {
        answerButtons: savedGame.isPlayerTurn,
        skillButtons: false,
        endTurnButton: false
      }
    });
    
    this.logMessage(`游戏已从 ${savedGame.saveTime} 的存档加载`, "system-message");
    this.updatePlayerSkillsUI();
    this.updateStatusEffectsUI("player");
    this.updateStatusEffectsUI("enemy");
    
    if (savedGame.isPlayerTurn) {
      this.startTurn();
    } else {
      this.startTurn();
    }
  },
  
  // 检查和解锁成就
  checkAchievements: function() {
    const achievements = {...this.data.achievements};
    const stats = this.data.gameStats;
    let achievementUnlocked = false;
    
    // 检查各项成就条件
    if (stats.playerWon && !achievements.FIRST_WIN.unlocked) {
      achievements.FIRST_WIN.unlocked = true;
      achievementUnlocked = true;
    }
    
    if (stats.correctAnswers === stats.totalQuestions && stats.totalQuestions >= 5 && !achievements.PERFECT_ANSWER.unlocked) {
      achievements.PERFECT_ANSWER.unlocked = true;
      achievementUnlocked = true;
    }
    
    if (stats.maxPlayerCrit >= 50 && !achievements.HIGH_DAMAGE.unlocked) {
      achievements.HIGH_DAMAGE.unlocked = true;
      achievementUnlocked = true;
    }
    
    if (stats.playerWon && this.data.player.hp < 20 && !achievements.SURVIVE_LOW.unlocked) {
      achievements.SURVIVE_LOW.unlocked = true;
      achievementUnlocked = true;
    }
    
    const totalCorrect = this.data.totalCorrectAnswers + (stats.correctAnswers || 0);
    if (totalCorrect >= 50 && !achievements.MASTER.unlocked) {
      achievements.MASTER.unlocked = true;
      achievementUnlocked = true;
    }
    
    // 保存成就和统计数据
    this.setData({
      achievements: achievements,
      totalCorrectAnswers: totalCorrect
    });
    
    wx.setStorageSync('achievements', achievements);
    wx.setStorageSync('totalCorrectAnswers', totalCorrect);
    
    // 显示成就解锁提示
    if (achievementUnlocked) {
      wx.showToast({
        title: '解锁新成就！',
        icon: 'success',
        duration: 2000
      });
    }
  }
});
// --- 成就系统 ---
const ACHIEVEMENTS = {
  FIRST_WIN: { id: 'FIRST_WIN', name: '初次胜利', description: '首次击败微积分恶魔', unlocked: false },
  PERFECT_ANSWER: { id: 'PERFECT_ANSWER', name: '完美解答', description: '一局游戏中回答全部问题正确', unlocked: false },
  HIGH_DAMAGE: { id: 'HIGH_DAMAGE', name: '毁灭打击', description: '单次造成50点以上伤害', unlocked: false },
  SURVIVE_LOW: { id: 'SURVIVE_LOW', name: '绝处逢生', description: '生命值低于20点的情况下获胜', unlocked: false },
  MASTER: { id: 'MASTER', name: '微积分大师', description: '累计答对50道题目', unlocked: false }
};

