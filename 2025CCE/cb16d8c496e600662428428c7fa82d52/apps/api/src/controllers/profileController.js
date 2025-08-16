const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const User = require('../models/user');

exports.getProfile = async (req, res) => {
  try {
    const u = await User.findByPk(req.user.id, {
      attributes: ['id','username','name','phone','email','avatar']
    });
    if (!u) return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    res.json(u);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
};

exports.updateProfile = async (req, res) => {
  const { name, password } = req.body;
  const avatarFile = req.file;

  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });

    if (!password) {
      return res.status(400).json({ error: '현재 비밀번호를 입력해주세요.' });
    }
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: '비밀번호가 일치하지 않습니다.' });
    }

    if (name) user.name = name;
    if (avatarFile) {
      if (user.avatar) {
        const old = path.join(__dirname, '..', 'uploads', 'avatars', path.basename(user.avatar));
        fs.rmSync(old, { force: true, recursive: true });
      }
      user.avatar = `/uploads/avatars/${avatarFile.filename}`;
    }

    await user.save();

    const { id, username, email, phone, avatar } = user;
    res.json({ id, username, name: user.name, phone, email, avatar });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
};
