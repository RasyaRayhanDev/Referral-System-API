const crypto = require('crypto');

const generateReferralCode = (length = 8) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < length; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
};

const generateDeviceFingerprint = (userAgent, ip) => {
    return crypto
        .createHash('sha256')
        .update(`${userAgent}-${ip}`)
        .digest('hex');
};

const isAccountOldEnough = (createdAt, minDays) => {
    const accountAge = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24);
    return accountAge >= minDays;
};

const sanitizeEmail = (email) => {
    return email.toLowerCase().trim();
};

const calculatePoints = (basePoints, multiplier = 1) => {
    return Math.floor(basePoints * multiplier);
};

const formatResponse = (success, data = null, message = '', errors = null) => {
    return {
        success,
        data,
        message,
        errors,
        timestamp: new Date().toISOString()
    };
};

module.exports = {
    generateReferralCode,
    generateDeviceFingerprint,
    isAccountOldEnough,
    sanitizeEmail,
    calculatePoints,
    formatResponse
};
