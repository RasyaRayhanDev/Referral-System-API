const express = require('express');
const router = express.Router();
const referralController = require('../controllers/referralController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

router.get('/my-code', authenticateToken, referralController.getMyReferralCode);
router.get('/validate/:code', optionalAuth, referralController.validateCode);
router.get('/my-referrals', authenticateToken, referralController.getMyReferrals);
router.get('/stats', authenticateToken, referralController.getMyStats);
router.post('/regenerate', authenticateToken, referralController.regenerateCode);

module.exports = router;
