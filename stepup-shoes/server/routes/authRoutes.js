const express = require('express');
const router = express.Router();
const { registerUser, loginUser, updateUserProfile } = require('../controllers/authController');

router.post('/signup', registerUser);
router.post('/login', loginUser);
router.put('/profile', updateUserProfile);

module.exports = router;
