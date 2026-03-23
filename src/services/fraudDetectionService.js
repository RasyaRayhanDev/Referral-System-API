const db = require('../models');
const { incrementCounter } = require('../config/redis');
const { Op } = require('sequelize');

const { User, Referral, FraudFlag } = db;

class FraudDetectionService {
    async checkSelfReferral(referrerId, refereeId) {
        if (referrerId === refereeId) {
            await this.createFraudFlag(
                refereeId,
                null,
                'self_referral',
                'high',
                'User attempted to use their own referral code'
            );
            return { isFraud: true, reason: 'Self-referral detected' };
        }
        return { isFraud: false };
    }

    async checkDuplicateReferral(userId) {
        const count = await Referral.count({
            where: { refereeId: userId }
        });

        if (count > 0) {
            await this.createFraudFlag(
                userId,
                null,
                'duplicate_referral',
                'medium',
                'User already has a referral record'
            );
            return { isFraud: true, reason: 'User already used a referral code' };
        }

        return { isFraud: false };
    }

    async checkIPAbuse(ipAddress, userId) {
        const maxAccountsPerIP = parseInt(process.env.MAX_ACCOUNTS_PER_IP);
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const accountCount = await User.count({
            where: {
                ipAddress,
                createdAt: { [Op.gt]: sevenDaysAgo }
            },
            distinct: true
        });

        if (accountCount >= maxAccountsPerIP) {
            await this.createFraudFlag(
                userId,
                null,
                'ip_abuse',
                'high',
                `Multiple accounts (${accountCount}) from same IP: ${ipAddress}`,
                ipAddress
            );
            return { isFraud: true, reason: 'Too many accounts from this IP address' };
        }

        return { isFraud: false };
    }

    async checkDeviceAbuse(deviceFingerprint, userId) {
        const maxAccountsPerDevice = parseInt(process.env.MAX_ACCOUNTS_PER_DEVICE);
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const accountCount = await User.count({
            where: {
                deviceFingerprint,
                createdAt: { [Op.gt]: sevenDaysAgo }
            },
            distinct: true
        });

        if (accountCount >= maxAccountsPerDevice) {
            await this.createFraudFlag(
                userId,
                null,
                'device_abuse',
                'high',
                `Multiple accounts (${accountCount}) from same device`,
                null,
                deviceFingerprint
            );
            return { isFraud: true, reason: 'Too many accounts from this device' };
        }

        return { isFraud: false };
    }

    async checkReferralRateLimit(userId) {
        const maxPerDay = parseInt(process.env.MAX_REFERRALS_PER_DAY);
        const key = `referral_limit:${userId}:${new Date().toISOString().split('T')[0]}`;

        const count = await incrementCounter(key, 86400);

        if (count > maxPerDay) {
            await this.createFraudFlag(
                userId,
                null,
                'referral_spam',
                'medium',
                `User exceeded daily referral limit (${count}/${maxPerDay})`
            );
            return { isLimited: true, reason: 'Daily referral limit exceeded' };
        }

        return { isLimited: false };
    }

    async checkSuspiciousPattern(referrerId) {
        const twentyFourHoursAgo = new Date();
        twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

        const recentReferrals = await Referral.findAll({
            where: {
                referrerId,
                createdAt: { [Op.gt]: twentyFourHoursAgo }
            },
            include: [{
                model: User,
                as: 'referee',
                attributes: ['ipAddress', 'deviceFingerprint']
            }]
        });

        if (recentReferrals.length < 3) {
            return { isSuspicious: false };
        }

        const ipSet = new Set();
        const deviceSet = new Set();

        recentReferrals.forEach(ref => {
            if (ref.referee.ipAddress) ipSet.add(ref.referee.ipAddress);
            if (ref.referee.deviceFingerprint) deviceSet.add(ref.referee.deviceFingerprint);
        });

        if (ipSet.size === 1 && recentReferrals.length >= 3) {
            await this.createFraudFlag(
                referrerId,
                null,
                'suspicious_pattern',
                'critical',
                `Multiple referrals (${recentReferrals.length}) from same IP in 24h`
            );
            return { isSuspicious: true, reason: 'Suspicious referral pattern detected' };
        }

        if (deviceSet.size === 1 && recentReferrals.length >= 3) {
            await this.createFraudFlag(
                referrerId,
                null,
                'suspicious_pattern',
                'critical',
                `Multiple referrals (${recentReferrals.length}) from same device in 24h`
            );
            return { isSuspicious: true, reason: 'Suspicious referral pattern detected' };
        }

        return { isSuspicious: false };
    }

    async createFraudFlag(userId, referralId, flagType, severity, description, ipAddress = null, deviceFingerprint = null) {
        await FraudFlag.create({
            userId,
            referralId,
            flagType,
            severity,
            description,
            ipAddress,
            deviceFingerprint
        });
    }

    async getFraudFlags(userId = null, isResolved = null, limit = 50, offset = 0) {
        const whereClause = {};

        if (userId) {
            whereClause.userId = userId;
        }

        if (isResolved !== null) {
            whereClause.isResolved = isResolved;
        }

        const flags = await FraudFlag.findAll({
            where: whereClause,
            include: [{
                model: User,
                as: 'user',
                attributes: ['email', 'fullName']
            }],
            order: [['createdAt', 'DESC']],
            limit,
            offset
        });

        return flags;
    }

    async resolveFraudFlag(flagId, adminUserId) {
        await FraudFlag.update(
            {
                isResolved: true,
                resolvedAt: new Date(),
                resolvedBy: adminUserId
            },
            { where: { id: flagId } }
        );
        return true;
    }
}

module.exports = new FraudDetectionService();
