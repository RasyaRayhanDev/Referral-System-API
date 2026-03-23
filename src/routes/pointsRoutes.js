const express = require('express');
const router = express.Router();
const pointsController = require('../controllers/pointsController');
const { authenticateToken } = require('../middleware/auth');

router.get('/balance', authenticateToken, pointsController.getBalance);
router.get('/transactions', authenticateToken, pointsController.getTransactions);
router.get('/leaderboard', pointsController.getLeaderboard);

module.exports = router;
