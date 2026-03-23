const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/verify-email', authenticateToken, authController.verifyEmail);
router.get('/profile', authenticateToken, authController.getProfile);

module.exports = router;
