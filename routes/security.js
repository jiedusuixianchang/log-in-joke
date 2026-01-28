const express = require('express');
const router = express.Router();
const svgCaptcha = require('svg-captcha');
const { 
  generateSmsCode,
  generateSliderData,
  generateCaptcha
} = require('../controllers/securityController');

router.get('/captcha', generateCaptcha);

router.post('/sms-code', (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ success: false, error: '手机号不能为空' });
  }
  const code = generateSmsCode(phone);
  console.log(`[模拟] 发送短信验证码到 ${phone}: ${code}`);
  res.json({ 
    success: true, 
    message: '验证码已发送（模拟）',
    code: code
  });
});

router.get('/slider', generateSliderData);

module.exports = router;