const express = require('express');
const path = require('path');
const router = express.Router();
const fs = require('node:fs');

router.get('/', (req, res) => {
  res.render('login.html');
});

router.get('/dashboard', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }
  res.render('index.html', { user: req.session.user });
});

router.get('/evidence', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/');
  }
  res.render('upload.html', { user: req.session.user });
});

router.get('/admin', (req, res) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.redirect('/dashboard');
  }
  const flag = fs.readFileSync('/flag.txt', 'utf8');
  res.render('admin.html', { flag });
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

module.exports = router;
