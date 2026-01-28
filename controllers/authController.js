const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { recordLoginAttempt } = require('../middleware/securityMiddleware');

const SECRET_KEY = 'your-secret-key-change-this-in-production';

const users = [
  {
    username: 'admin',
    password: bcrypt.hashSync('Admin@123', 10),
    phone: '13800138000'
  },
  {
    username: 'test',
    password: bcrypt.hashSync('Test@123', 10),
    phone: '13900139000'
  }
];

const login = async (req, res) => {
  const { username, password } = req.body;
  
  const user = users.find(u => u.username === username);
  
  if (!user) {
    recordLoginAttempt(username, false);
    return res.status(401).json({ success: false, error: '用户名或密码错误，你是不是记错了？' });
  }
  
  const isPasswordValid = await bcrypt.compare(password, user.password);
  
  if (!isPasswordValid) {
    recordLoginAttempt(username, false);
    return res.status(401).json({ success: false, error: '用户名或密码错误，再想想？' });
  }
  
  recordLoginAttempt(username, true);
  
  const token = jwt.sign(
    { username: user.username, phone: user.phone },
    SECRET_KEY,
    { expiresIn: '24h' }
  );
  
  res.cookie('token', token, {
    httpOnly: true,
    secure: false,
    maxAge: 24 * 60 * 60 * 1000
  });
  
  res.json({ 
    success: true, 
    message: '登录成功',
    token: token,
    user: { username: user.username }
  });
};

module.exports = { login };