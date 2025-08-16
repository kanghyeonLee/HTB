const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { JWT_SECRET } = require('../config/jwt');

class AuthService {
  async register(userData) {
    const { username, password, name, phone, email, consent } = userData;
    
    if (!consent) {
      throw new Error('개인정보 처리방침에 동의해야 합니다.');
    }
    
    if (!username || !password || !name || !phone || !email) {
      throw new Error('모든 필드를 입력하세요.');
    }

    const numericPhone = phone.replace(/\D/g, '');
    if (!/^\d{10,11}$/.test(numericPhone)) {
      throw new Error('전화번호 형식이 올바르지 않습니다.');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('이메일 형식이 올바르지 않습니다.');
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      passwordHash: hash,
      name,
      phone: numericPhone,
      email
    });

    return { message: '가입 성공' };
  }

  async login(username, password) {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      throw new Error('아이디 또는 비밀번호가 올바르지 않습니다.');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new Error('아이디 또는 비밀번호가 올바르지 않습니다.');
    }

    const token = jwt.sign(
      { id: user.id, username: user.username }, 
      JWT_SECRET, 
      { expiresIn: '1h' }
    );

    return { token };
  }

  async checkUsername(username) {
    const exists = await User.findOne({ where: { username } });
    return { available: !exists };
  }

  async checkEmail(email) {
    const exists = await User.findOne({ where: { email } });
    return { available: !exists };
  }

  async checkPhone(phone) {
    const exists = await User.findOne({ where: { phone } });
    return { available: !exists };
  }
}

module.exports = new AuthService();