const db = require('../models');
const { generateReferralCode } = require('../utils/helpers');
const { Op } = require('sequelize');

const { User, ReferralCode, Referral, PointLedger } = db;

class ReferralService {
    async getUserReferralCode(userId) {
        let code = await ReferralCode.findOne({
            where: { userId, isActive: true }
        });

        if (!code) {
            const newCode = generateReferralCode();
            code = await ReferralCode.create({
                userId,
                code: newCode
            });
        }

        return code;
    }

    async validateReferralCode(code, userId = null) {
        const referralCode = await ReferralCode.findOne({
            where: { code },
            include: [{
                model: User,
                as: 'user',
                attributes: ['isActive', 'isBanned']
            }]
        });

        if (!referralCode) {
            return { valid: false, reason: 'Code not found' };
        }

        if (!referralCode.isActive) {
            return { valid: false, reason: 'Code is inactive' };
        }

        if (!referralCode.user.isActive || referralCode.user.isBanned) {
            return { valid: false, reason: 'Code owner account is not active' };
        }

        if (userId && referralCode.userId === userId) {
            return { valid: false, reason: 'Cannot use your own referral code' };
        }

        if (referralCode.maxUses && referralCode.currentUses >= referralCode.maxUses) {
            return { valid: false, reason: 'Code has reached maximum uses' };
        }

        if (referralCode.expiresAt && new Date(referralCode.expiresAt) < new Date()) {
            return { valid: false, reason: 'Code has expired' };
        }

        return { valid: true, codeId: referralCode.id, ownerId: referralCode.userId };
    }

    async getUserReferrals(userId, status = null) {
        const whereClause = { referrerId: userId };
        
        if (status) {
            whereClause.status = status;
        }

        const referrals = await Referral.findAll({
            where: whereClause,
            include: [
                {
                    model: User,
                    as: 'referee',
                    attributes: ['email', 'fullName', 'createdAt', 'isEmailVerified']
                },
                {
                    model: ReferralCode,
                    as: 'referralCode',
                    attributes: ['code']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return referrals.map(r => ({
            ...r.toJSON(),
            refereeEmail: r.referee.email,
            refereeName: r.referee.fullName,
            refereeJoinedAt: r.referee.createdAt,
            refereeVerified: r.referee.isEmailVerified,
            referralCodeUsed: r.referralCode.code
        }));
    }

    async getReferralStats(userId) {
        const totalReferrals = await Referral.count({
            where: { referrerId: userId }
        });

        const qualifiedReferrals = await Referral.count({
            where: { referrerId: userId, status: 'qualified' }
        });

        const pendingReferrals = await Referral.count({
            where: { referrerId: userId, status: 'pending' }
        });

        const pointsResult = await PointLedger.sum('points', {
            where: {
                userId,
                referralId: { [Op.ne]: null },
                transactionType: 'earned'
            }
        });

        return {
            totalReferrals,
            qualifiedReferrals,
            pendingReferrals,
            totalPointsEarned: pointsResult || 0
        };
    }

    async regenerateReferralCode(userId) {
        await ReferralCode.update(
            { isActive: false },
            { where: { userId } }
        );

        const newCode = generateReferralCode();
        const code = await ReferralCode.create({
            userId,
            code: newCode
        });

        return code;
    }
}

module.exports = new ReferralService();
