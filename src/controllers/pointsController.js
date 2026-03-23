const pointLedgerService = require('../services/pointLedgerService');
const { formatResponse } = require('../utils/helpers');

class PointsController {
    async getBalance(req, res) {
        try {
            const userId = req.user.userId;

            const balance = await pointLedgerService.getUserBalance(userId);

            return res.status(200).json(formatResponse(true, { balance }, 'Balance retrieved'));
        } catch (error) {
            console.error('Get balance error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async getTransactions(req, res) {
        try {
            const userId = req.user.userId;
            const limit = parseInt(req.query.limit) || 50;
            const offset = parseInt(req.query.offset) || 0;

            const transactions = await pointLedgerService.getUserTransactions(userId, limit, offset);

            return res.status(200).json(formatResponse(true, transactions, 'Transactions retrieved'));
        } catch (error) {
            console.error('Get transactions error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async getLeaderboard(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 10;

            const leaderboard = await pointLedgerService.getLeaderboard(limit);

            return res.status(200).json(formatResponse(true, leaderboard, 'Leaderboard retrieved'));
        } catch (error) {
            console.error('Get leaderboard error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }
}

module.exports = new PointsController();
