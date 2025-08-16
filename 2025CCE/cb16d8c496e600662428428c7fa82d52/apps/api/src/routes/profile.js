const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const uploadAvatar = require('../config/multerAvatar');
const { getProfile, updateProfile } = require('../controllers/profileController');

router.get('/profile', auth, getProfile);
router.put('/profile', auth, uploadAvatar.single('avatar'), updateProfile);

module.exports = router;