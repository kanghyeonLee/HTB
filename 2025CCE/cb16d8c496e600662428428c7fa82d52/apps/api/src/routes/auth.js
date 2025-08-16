const express = require('express');
const router = express.Router();
const { register, login, checkUsername, checkEmail, checkPhone } = require('../controllers/authController');
router.post('/register', register);
router.post('/login', login);
router.get('/check-username', checkUsername);
router.get('/check-email', checkEmail);
router.get('/check-phone', checkPhone);
module.exports = router;