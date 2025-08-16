const authService = require('../services/authService');

exports.register = async (req, res) => {
  try {
    const result = await authService.register(req.body);
    res.json(result);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      const field = err.errors[0].path;
      return res.status(400).json({ error: `${field}이(가) 이미 사용중입니다.` });
    }
    res.status(400).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await authService.login(username, password);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.checkUsername = async (req, res) => {
  try {
    const result = await authService.checkUsername(req.query.username);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: '서버 오류' });
  }
};

exports.checkEmail = async (req, res) => {
  try {
    const result = await authService.checkEmail(req.query.email);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: '서버 오류' });
  }
};

exports.checkPhone = async (req, res) => {
  try {
    const result = await authService.checkPhone(req.query.phone);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: '서버 오류' });
  }
};