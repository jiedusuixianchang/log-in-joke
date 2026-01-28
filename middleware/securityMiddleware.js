const svgCaptcha = require('svg-captcha');

// 导出这些变量，供其他模块使用
const captchaStore = new Map();
const smsCodeStore = new Map();
const ipFrequencyStore = new Map();
const accountLockStore = new Map();
const timeLimitStore = new Map();

const verifyCaptcha = (req, res, next) => {
  const { captcha, captchaId } = req.body;
  const storedCaptcha = captchaStore.get(captchaId);
  
  if (!storedCaptcha) {
    return res.status(400).json({ success: false, error: '验证码已过期，别用旧的验证码' });
  }
  
  if (captcha.toLowerCase() !== storedCaptcha.toLowerCase()) {
    captchaStore.delete(captchaId);
    return res.status(400).json({ success: false, error: '验证码错误，你的眼睛还好吗？' });
  }
  
  captchaStore.delete(captchaId);
  next();
};

const verifySmsCode = (req, res, next) => {
  const { smsCode, phone } = req.body;
  
  if (!smsCode) {
    return res.status(400).json({ success: false, error: '短信验证码不能为空，别想跳过' });
  }
  
  const storedCode = smsCodeStore.get(phone);
  
  if (!storedCode) {
    return res.status(400).json({ success: false, error: '请先获取短信验证码，别瞎编' });
  }
  
  if (Date.now() - storedCode.timestamp > 5 * 60 * 1000) {
    smsCodeStore.delete(phone);
    return res.status(400).json({ success: false, error: '短信验证码已过期，太慢了' });
  }
  
  if (smsCode !== storedCode.code) {
    smsCodeStore.delete(phone);
    return res.status(400).json({ success: false, error: '短信验证码错误，你真的收到了吗？' });
  }
  
  smsCodeStore.delete(phone);
  next();
};

const verifySlider = (req, res, next) => {
  const { sliderVerified } = req.body;
  
  if (!sliderVerified) {
    return res.status(400).json({ success: false, error: '请完成滑块验证，别想偷懒' });
  }
  
  next();
};

const verifyMouseTrajectory = (req, res, next) => {
  const { mouseTrajectory } = req.body;
  
  if (!mouseTrajectory || mouseTrajectory.length < 10) {
    return res.status(400).json({ success: false, error: '鼠标轨迹异常，请正常操作' });
  }
  
  const timeSpan = mouseTrajectory[mouseTrajectory.length - 1].timestamp - mouseTrajectory[0].timestamp;
  if (timeSpan < 500) {
    return res.status(400).json({ success: false, error: '操作过快，疑似机器人' });
  }
  
  next();
};

const verifyClickBehavior = (req, res, next) => {
  const { clickBehavior } = req.body;
  
  if (!clickBehavior || clickBehavior.length < 3) {
    return res.status(400).json({ success: false, error: '点击行为异常' });
  }
  
  const clickInterval = clickBehavior[1].timestamp - clickBehavior[0].timestamp;
  if (clickInterval < 100) {
    return res.status(400).json({ success: false, error: '点击频率异常，疑似脚本' });
  }
  
  next();
};

const checkIpFrequency = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  
  if (!ipFrequencyStore.has(ip)) {
    ipFrequencyStore.set(ip, []);
  }
  
  const attempts = ipFrequencyStore.get(ip);
  const recentAttempts = attempts.filter(time => now - time < 60 * 1000);
  
  if (recentAttempts.length >= 3) {
    return res.status(429).json({ success: false, error: '该IP登录频率过高，别太急躁，喝口水冷静1分钟' });
  }
  
  recentAttempts.push(now);
  ipFrequencyStore.set(ip, recentAttempts);
  next();
};

const checkAccountLock = (req, res, next) => {
  const { username } = req.body;
  
  if (accountLockStore.has(username)) {
    const lockInfo = accountLockStore.get(username);
    if (Date.now() < lockInfo.expireTime) {
      const remainingMinutes = Math.ceil((lockInfo.expireTime - Date.now()) / 60000);
      return res.status(423).json({ 
        success: false, 
        error: `账号已被锁定，请${remainingMinutes}分钟后再试，好好反思一下` 
      });
    } else {
      accountLockStore.delete(username);
    }
  }
  
  next();
};

const checkTimeLimit = (req, res, next) => {
  const { username } = req.body;
  const now = Date.now();
  const currentHour = new Date(now).getHours();
  
  if (currentHour >= 2 && currentHour <= 5) {
    return res.status(403).json({ 
      success: false, 
      error: '凌晨2-5点为系统维护时间，去睡觉吧，别熬夜了' 
    });
  }
  
  if (!timeLimitStore.has(username)) {
    timeLimitStore.set(username, []);
  }
  
  const loginTimes = timeLimitStore.get(username);
  const todayLogins = loginTimes.filter(time => {
    const loginDate = new Date(time);
    const today = new Date(now);
    return loginDate.toDateString() === today.toDateString();
  });
  
  if (todayLogins.length >= 10) {
    return res.status(429).json({ 
      success: false, 
      error: '今日登录次数已达上限，别太沉迷，明天再来吧' 
    });
  }
  
  next();
};

const checkWeakPassword = (req, res, next) => {
  const { password } = req.body;
  
  const weakPasswords = ['123456', 'password', '123456789', '12345678', '111111', '123123', 'admin', 'qwerty'];
  
  if (weakPasswords.includes(password.toLowerCase())) {
    return res.status(400).json({ 
      success: false, 
      error: '密码过于简单，这种密码会被系统鄙视的' 
    });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ 
      success: false, 
      error: '密码长度不能少于6位，别偷懒' 
    });
  }
  
  if (!/[A-Z]/.test(password)) {
    return res.status(400).json({ 
      success: false, 
      error: '密码必须包含大写字母，加点大写字母吧' 
    });
  }
  
  if (!/[0-9]/.test(password)) {
    return res.status(400).json({ 
      success: false, 
      error: '密码必须包含数字，加点数字吧' 
    });
  }
  
  if (!/[!@#$%^&*]/.test(password)) {
    return res.status(400).json({ 
      success: false, 
      error: '密码必须包含特殊字符，加点符号吧' 
    });
  }
  
  next();
};

const checkUsernameLength = (req, res, next) => {
  const { username } = req.body;
  
  if (username.length < 3) {
    return res.status(400).json({ 
      success: false, 
      error: '用户名长度不能少于3位，太短了吧' 
    });
  }
  
  if (username.length > 20) {
    return res.status(400).json({ 
      success: false, 
      error: '用户名长度不能超过20位，太长了' 
    });
  }
  
  next();
};

const checkSpecialCharacters = (req, res, next) => {
  const { username } = req.body;
  
  const specialChars = /[!@#$%^&*(),.?":{}|<>]/;
  if (specialChars.test(username)) {
    return res.status(400).json({ 
      success: false, 
      error: '用户名不能包含特殊字符，别搞事' 
    });
  }
  
  const chineseChars = /[\u4e00-\u9fa5]/;
  if (chineseChars.test(username)) {
    return res.status(400).json({ 
      success: false, 
      error: '用户名不能包含中文字符，这是英文系统' 
    });
  }
  
  const emojiPattern = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}]/u;
  if (emojiPattern.test(username)) {
    return res.status(400).json({ 
      success: false, 
      error: '用户名不能包含表情符号，这不是聊天软件' 
    });
  }
  
  next();
};

const recordLoginAttempt = (username, success) => {
  const now = Date.now();
  
  if (!timeLimitStore.has(username)) {
    timeLimitStore.set(username, []);
  }
  
  const loginTimes = timeLimitStore.get(username);
  loginTimes.push(now);
  timeLimitStore.set(username, loginTimes);
  
  if (!success) {
    if (!accountLockStore.has(username)) {
      accountLockStore.set(username, { count: 0, expireTime: 0 });
    }
    
    const lockInfo = accountLockStore.get(username);
    lockInfo.count++;
    
    if (lockInfo.count >= 5) {
      lockInfo.expireTime = now + 30 * 60 * 1000;
      lockInfo.count = 0;
    }
    
    accountLockStore.set(username, lockInfo);
  } else {
    accountLockStore.delete(username);
  }
};

module.exports = {
  verifyCaptcha,
  verifySmsCode,
  verifySlider,
  verifyMouseTrajectory,
  verifyClickBehavior,
  checkIpFrequency,
  checkAccountLock,
  checkTimeLimit,
  checkWeakPassword,
  checkUsernameLength,
  checkSpecialCharacters,
  recordLoginAttempt,
  // 导出存储变量
  captchaStore,
  smsCodeStore
};