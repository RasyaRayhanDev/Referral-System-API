module.exports = (sequelize, Sequelize) => {
    const User = sequelize.define('users', {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        email: {
            type: Sequelize.STRING(255),
            unique: true,
            allowNull: false
        },
        passwordHash: {
            type: Sequelize.STRING(255),
            allowNull: false,
            field: 'password_hash'
        },
        fullName: {
            type: Sequelize.STRING(255),
            field: 'full_name'
        },
        isEmailVerified: {
            type: Sequelize.BOOLEAN,
            defaultValue: false,
            field: 'is_email_verified'
        },
        isActive: {
            type: Sequelize.BOOLEAN,
            defaultValue: true,
            field: 'is_active'
        },
        isBanned: {
            type: Sequelize.BOOLEAN,
            defaultValue: false,
            field: 'is_banned'
        },
        verifiedAt: {
            type: Sequelize.DATE,
            field: 'verified_at'
        },
        lastLogin: {
            type: Sequelize.DATE,
            field: 'last_login'
        },
        ipAddress: {
            type: Sequelize.STRING(45),
            field: 'ip_address'
        },
        deviceFingerprint: {
            type: Sequelize.STRING(255),
            field: 'device_fingerprint'
        }
    }, {
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    });

    return User;
};
