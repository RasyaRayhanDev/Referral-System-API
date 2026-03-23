const db = require('../models');
const pointLedgerService = require('./pointLedgerService');

const { RewardClaim, User, PointLedger } = db;

class RewardClaimService {
    async createClaim(userId, pointsToClaim, claimType = 'withdrawal') {
        const transaction = await db.sequelize.transaction();

        try {
            const balance = await pointLedgerService.getUserBalance(userId);
            const minPoints = parseInt(process.env.MIN_POINTS_TO_CLAIM);

            if (balance < minPoints) {
                throw new Error(`Minimum ${minPoints} points required to claim`);
            }

            if (pointsToClaim > balance) {
                throw new Error('Insufficient points balance');
            }

            const pendingCount = await RewardClaim.count({
                where: { userId, status: 'pending' }
            });

            if (pendingCount > 0) {
                throw new Error('You have a pending claim. Please wait for it to be processed');
            }

            const claim = await RewardClaim.create({
                userId,
                pointsClaimed: pointsToClaim,
                claimType,
                status: 'pending'
            }, { transaction });

            await PointLedger.create({
                userId,
                points: pointsToClaim,
                transactionType: 'frozen',
                description: `Points frozen for claim #${claim.id}`
            }, { transaction });

            await transaction.commit();
            return claim;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async getUserClaims(userId, limit = 20, offset = 0) {
        const claims = await RewardClaim.findAll({
            where: { userId },
            order: [['createdAt', 'DESC']],
            limit,
            offset
        });

        return claims;
    }

    async approveClaim(claimId, adminUserId) {
        const transaction = await db.sequelize.transaction();

        try {
            const claim = await RewardClaim.findByPk(claimId);

            if (!claim) {
                throw new Error('Claim not found');
            }

            if (claim.status !== 'pending') {
                throw new Error('Claim is not pending');
            }

            await claim.update({
                status: 'approved',
                processedAt: new Date(),
                processedBy: adminUserId
            }, { transaction });

            await PointLedger.create({
                userId: claim.userId,
                points: claim.pointsClaimed,
                transactionType: 'claimed',
                description: `Claim #${claimId} approved`
            }, { transaction });

            await transaction.commit();
            return true;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async rejectClaim(claimId, adminUserId, reason) {
        const transaction = await db.sequelize.transaction();

        try {
            const claim = await RewardClaim.findByPk(claimId);

            if (!claim) {
                throw new Error('Claim not found');
            }

            if (claim.status !== 'pending') {
                throw new Error('Claim is not pending');
            }

            await claim.update({
                status: 'rejected',
                processedAt: new Date(),
                processedBy: adminUserId,
                rejectionReason: reason
            }, { transaction });

            await PointLedger.create({
                userId: claim.userId,
                points: claim.pointsClaimed,
                transactionType: 'refunded',
                description: `Claim #${claimId} rejected - points refunded`
            }, { transaction });

            await transaction.commit();
            return true;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async getAllPendingClaims(limit = 50, offset = 0) {
        const claims = await RewardClaim.findAll({
            where: { status: 'pending' },
            include: [{
                model: User,
                as: 'user',
                attributes: ['email', 'fullName']
            }],
            order: [['createdAt', 'ASC']],
            limit,
            offset
        });

        return claims;
    }
}

module.exports = new RewardClaimService();
