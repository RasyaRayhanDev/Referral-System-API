const rewardClaimService = require('../services/rewardClaimService');
const { formatResponse } = require('../utils/helpers');

class ClaimController {
    async createClaim(req, res) {
        try {
            const userId = req.user.userId;
            const { points, claimType } = req.body;

            if (!points || points <= 0) {
                return res.status(400).json(formatResponse(false, null, 'Invalid points amount'));
            }

            const claim = await rewardClaimService.createClaim(userId, points, claimType);

            return res.status(201).json(formatResponse(true, claim, 'Claim created successfully'));
        } catch (error) {
            console.error('Create claim error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async getMyClaims(req, res) {
        try {
            const userId = req.user.userId;
            const limit = parseInt(req.query.limit) || 20;
            const offset = parseInt(req.query.offset) || 0;

            const claims = await rewardClaimService.getUserClaims(userId, limit, offset);

            return res.status(200).json(formatResponse(true, claims, 'Claims retrieved'));
        } catch (error) {
            console.error('Get claims error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async approveClaim(req, res) {
        try {
            const { claimId } = req.params;
            const adminUserId = req.user.userId;

            await rewardClaimService.approveClaim(claimId, adminUserId);

            return res.status(200).json(formatResponse(true, null, 'Claim approved'));
        } catch (error) {
            console.error('Approve claim error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async rejectClaim(req, res) {
        try {
            const { claimId } = req.params;
            const { reason } = req.body;
            const adminUserId = req.user.userId;

            if (!reason) {
                return res.status(400).json(formatResponse(false, null, 'Rejection reason required'));
            }

            await rewardClaimService.rejectClaim(claimId, adminUserId, reason);

            return res.status(200).json(formatResponse(true, null, 'Claim rejected'));
        } catch (error) {
            console.error('Reject claim error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async getPendingClaims(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 50;
            const offset = parseInt(req.query.offset) || 0;

            const claims = await rewardClaimService.getAllPendingClaims(limit, offset);

            return res.status(200).json(formatResponse(true, claims, 'Pending claims retrieved'));
        } catch (error) {
            console.error('Get pending claims error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }
}

module.exports = new ClaimController();
