const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../models');
const { generateReferralCode, sanitizeEmail, generateDeviceFingerprint } = require('../utils/helpers');

const { User, ReferralCode, Referral, RewardRule, PointLedger } = db;

class AuthService {
    async register(email, password, fullName, referralCode, ipAddress, userAgent) {
        const sanitizedEmail = sanitizeEmail(email);
        const deviceFingerprint = generateDeviceFingerprint(userAgent, ipAddress);

        const existingUser = await User.findOne({ where: { email: sanitizedEmail } });

        if (existingUser) {
            throw new Error('Email already registered');
        }

        if (referralCode) {
            const codeCheck = await ReferralCode.findOne({
                where: { code: referralCode, isActive: true },
                include: [{
                    model: User,
                    as: 'user',
                    where: { isActive: true, isBanned: false }
                }]
            });

            if (!codeCheck) {
                throw new Error('Invalid referral code');
            }

            if (codeCheck.maxUses && codeCheck.currentUses >= codeCheck.maxUses) {
                throw new Error('Referral code has reached maximum uses');
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            email: sanitizedEmail,
            passwordHash: hashedPassword,
            fullName,
            ipAddress,
            deviceFingerprint
        });

        const newCode = generateReferralCode();
        await ReferralCode.create({
            userId: user.id,
            code: newCode
        });

        if (referralCode) {
            const referralCodeRecord = await ReferralCode.findOne({
                where: { code: referralCode }
            });

            if (referralCodeRecord && referralCodeRecord.userId !== user.id) {
                await Referral.create({
                    referrerId: referralCodeRecord.userId,
                    refereeId: user.id,
                    referralCodeId: referralCodeRecord.id,
                    status: 'pending'
                });

                await referralCodeRecord.increment('currentUses');
            }
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        return {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                referralCode: newCode
            },
            token
        };
    }

    async login(email, password, ipAddress) {
        const sanitizedEmail = sanitizeEmail(email);

        const user = await User.findOne({ where: { email: sanitizedEmail } });

        if (!user) {
            throw new Error('Invalid credentials');
        }

        if (user.isBanned) {
            throw new Error('Account has been banned');
        }

        if (!user.isActive) {
            throw new Error('Account is inactive');
        }

        const isValidPassword = await bcrypt.compare(password, user.passwordHash);
        if (!isValidPassword) {
            throw new Error('Invalid credentials');
        }

        await user.update({
            lastLogin: new Date(),
            ipAddress
        });

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        const userCode = await ReferralCode.findOne({
            where: { userId: user.id, isActive: true }
        });

        return {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                isEmailVerified: user.isEmailVerified,
                referralCode: userCode?.code
            },
            token
        };
    }

    async verifyEmail(userId) {
        await User.update(
            { isEmailVerified: true, verifiedAt: new Date() },
            { where: { id: userId } }
        );

        const referral = await Referral.findOne({
            where: { refereeId: userId, status: 'pending' }
        });

        if (referral) {
            const rewardRule = await RewardRule.findOne({
                where: { triggerEvent: 'email_verified', isActive: true }
            });

            if (rewardRule) {
                await PointLedger.create({
                    userId: referral.referrerId,
                    referralId: referral.id,
                    rewardRuleId: rewardRule.id,
                    points: rewardRule.pointsAmount,
                    transactionType: 'earned',
                    description: 'Email verification reward'
                });
            }
        }

        return true;
    }
}

module.exports = new AuthService();
