const referralService = require('../services/referralService');
const { formatResponse } = require('../utils/helpers');

class ReferralController {
    async getMyReferralCode(req, res) {
        try {
            const userId = req.user.userId;
            const code = await referralService.getUserReferralCode(userId);

            return res.status(200).json(formatResponse(true, code, 'Referral code retrieved'));
        } catch (error) {
            console.error('Get referral code error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async validateCode(req, res) {
        try {
            const { code } = req.params;
            const userId = req.user?.userId;

            const validation = await referralService.validateReferralCode(code, userId);

            return res.status(200).json(formatResponse(true, validation, 'Code validation result'));
        } catch (error) {
            console.error('Validate code error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async getMyReferrals(req, res) {
        try {
            const userId = req.user.userId;
            const { status } = req.query;

            const referrals = await referralService.getUserReferrals(userId, status);

            return res.status(200).json(formatResponse(true, referrals, 'Referrals retrieved'));
        } catch (error) {
            console.error('Get referrals error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async getMyStats(req, res) {
        try {
            const userId = req.user.userId;

            const stats = await referralService.getReferralStats(userId);

            return res.status(200).json(formatResponse(true, stats, 'Stats retrieved'));
        } catch (error) {
            console.error('Get stats error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async regenerateCode(req, res) {
        try {
            const userId = req.user.userId;

            const newCode = await referralService.regenerateReferralCode(userId);

            return res.status(200).json(formatResponse(true, newCode, 'New referral code generated'));
        } catch (error) {
            console.error('Regenerate code error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }
}

module.exports = new ReferralController();
