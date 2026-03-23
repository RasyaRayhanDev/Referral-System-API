const db = require('../models');
const { isAccountOldEnough } = require('../utils/helpers');

const { User, PointLedger, Referral, RewardRule } = db;

class PointLedgerService {
    async getUserBalance(userId) {
        const transactions = await PointLedger.findAll({
            where: { userId },
            attributes: ['points', 'transactionType']
        });

        let balance = 0;
        transactions.forEach(t => {
            if (['earned', 'refunded'].includes(t.transactionType)) {
                balance += t.points;
            } else if (['claimed', 'deducted', 'frozen'].includes(t.transactionType)) {
                balance -= t.points;
            }
        });

        return balance;
    }

    async getUserTransactions(userId, limit = 50, offset = 0) {
        const transactions = await PointLedger.findAll({
            where: { userId },
            include: [{
                model: RewardRule,
                as: 'rewardRule',
                attributes: ['ruleType', 'triggerEvent']
            }],
            order: [['createdAt', 'DESC']],
            limit,
            offset
        });

        return transactions;
    }

    async addPoints(userId, points, transactionType, description, referralId = null, rewardRuleId = null) {
        const transaction = await PointLedger.create({
            userId,
            referralId,
            rewardRuleId,
            points,
            transactionType,
            description
        });

        return transaction;
    }

    async deductPoints(userId, points, description) {
        const balance = await this.getUserBalance(userId);

        if (balance < points) {
            throw new Error('Insufficient points balance');
        }

        const transaction = await PointLedger.create({
            userId,
            points,
            transactionType: 'deducted',
            description
        });

        return transaction;
    }

    async processReferralReward(referralId) {
        const referral = await Referral.findByPk(referralId, {
            include: [{
                model: User,
                as: 'referee',
                attributes: ['createdAt', 'isEmailVerified']
            }]
        });

        if (!referral) {
            throw new Error('Referral not found');
        }

        if (referral.status !== 'pending') {
            throw new Error('Referral already processed');
        }

        if (!referral.referee.isEmailVerified) {
            throw new Error('Referee email not verified');
        }

        const minAgeDays = parseInt(process.env.MIN_ACCOUNT_AGE_DAYS);
        if (!isAccountOldEnough(referral.referee.createdAt, minAgeDays)) {
            throw new Error(`Account must be at least ${minAgeDays} days old`);
        }

        const rewardRule = await RewardRule.findOne({
            where: { triggerEvent: 'account_active_7_days', isActive: true }
        });

        if (!rewardRule) {
            throw new Error('No active reward rule found');
        }

        await referral.update({
            status: 'qualified',
            qualifiedAt: new Date()
        });

        await this.addPoints(
            referral.referrerId,
            rewardRule.pointsAmount,
            'earned',
            'Referral qualified reward',
            referralId,
            rewardRule.id
        );

        return true;
    }

    async getLeaderboard(limit = 10) {
        const users = await User.findAll({
            where: { isActive: true, isBanned: false },
            attributes: ['id', 'fullName', 'email'],
            include: [{
                model: PointLedger,
                as: 'pointTransactions',
                attributes: ['points', 'transactionType']
            }]
        });

        const leaderboard = users.map(user => {
            let totalPoints = 0;
            
            user.pointTransactions.forEach(transaction => {
                if (['earned', 'refunded'].includes(transaction.transactionType)) {
                    totalPoints += transaction.points;
                } else if (['claimed', 'deducted', 'frozen'].includes(transaction.transactionType)) {
                    totalPoints -= transaction.points;
                }
            });

            return {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                totalPoints
            };
        });

        leaderboard.sort((a, b) => b.totalPoints - a.totalPoints);

        return leaderboard.slice(0, limit);
    }
}

module.exports = new PointLedgerService();
