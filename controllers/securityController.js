const svgCaptcha = require('svg-captcha');
const { captchaStore, smsCodeStore } = require('../middleware/securityMiddleware');

const generateCaptcha = (req, res) => {
  const captcha = svgCaptcha.create({
    size: 4,
    ignoreChars: '0o1iIl',
    noise: 2,
    color: true,
    background: '#f0f0f0'
  });
  
  const captchaId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
  captchaStore.set(captchaId, captcha.text);
  
  res.json({
    success: true,
    captchaId: captchaId,
    captchaImage: captcha.data
  });
};

const generateSmsCode = (phone) => {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  smsCodeStore.set(phone, {
    code: code,
    timestamp: Date.now()
  });
  return code;
};

const generateSliderData = (req, res) => {
  const sliderId = Date.now().toString();
  const position = Math.floor(Math.random() * 200) + 50;
  
  res.json({
    success: true,
    sliderId: sliderId,
    position: position,
    backgroundImage: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjE1MCIgeT0iNzUiIGZvbnQtc2l6ZT0iMjAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiPuWbvueJh+WKoOi9veWksei0pTwvdGV4dD48L3N2Zz4='
  });
};

module.exports = {
  generateCaptcha,
  generateSmsCode,
  generateSliderData
};