const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claimController');
const { authenticateToken } = require('../middleware/auth');

router.post('/', authenticateToken, claimController.createClaim);
router.get('/my-claims', authenticateToken, claimController.getMyClaims);
router.get('/pending', authenticateToken, claimController.getPendingClaims);
router.post('/:claimId/approve', authenticateToken, claimController.approveClaim);
router.post('/:claimId/reject', authenticateToken, claimController.rejectClaim);

module.exports = router;
