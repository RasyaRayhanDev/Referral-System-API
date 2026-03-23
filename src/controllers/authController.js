const authService = require('../services/authService');
const fraudDetectionService = require('../services/fraudDetectionService');
const { formatResponse } = require('../utils/helpers');

class AuthController {
    async register(req, res) {
        try {
            const { email, password, fullName, referralCode } = req.body;
            const ipAddress = req.ip || req.connection.remoteAddress;
            const userAgent = req.headers['user-agent'];

            if (!email || !password) {
                return res.status(400).json(formatResponse(false, null, 'Email and password are required'));
            }

            const result = await authService.register(email, password, fullName, referralCode, ipAddress, userAgent);

            return res.status(201).json(formatResponse(true, result, 'Registration successful'));
        } catch (error) {
            console.error('Registration error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async login(req, res) {
        try {
            const { email, password } = req.body;
            const ipAddress = req.ip || req.connection.remoteAddress;

            if (!email || !password) {
                return res.status(400).json(formatResponse(false, null, 'Email and password are required'));
            }

            const result = await authService.login(email, password, ipAddress);

            return res.status(200).json(formatResponse(true, result, 'Login successful'));
        } catch (error) {
            console.error('Login error:', error);
            return res.status(401).json(formatResponse(false, null, error.message));
        }
    }

    async verifyEmail(req, res) {
        try {
            const userId = req.user.userId;

            await authService.verifyEmail(userId);

            return res.status(200).json(formatResponse(true, null, 'Email verified successfully'));
        } catch (error) {
            console.error('Email verification error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }

    async getProfile(req, res) {
        try {
            const userId = req.user.userId;

            return res.status(200).json(formatResponse(true, { userId }, 'Profile retrieved'));
        } catch (error) {
            console.error('Get profile error:', error);
            return res.status(400).json(formatResponse(false, null, error.message));
        }
    }
}

module.exports = new AuthController();
