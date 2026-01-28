const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const { 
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
  checkSpecialCharacters
} = require('../middleware/securityMiddleware');
const { login } = require('../controllers/authController');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, error: '登录尝试次数过多，请15分钟后再试' }
});

router.post('/login', 
  loginLimiter,
  [
    body('username').notEmpty().withMessage('用户名不能为空'),
    body('password').notEmpty().withMessage('密码不能为空'),
    body('captcha').notEmpty().withMessage('验证码不能为空')
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
  },
  checkIpFrequency,
  checkTimeLimit,
  checkAccountLock,
  checkUsernameLength,
  checkSpecialCharacters,
  verifyCaptcha,
  verifySmsCode,
  verifySlider,
  verifyMouseTrajectory,
  verifyClickBehavior,
  checkWeakPassword,
  login
);

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: '登出成功' });
});

module.exports = router;