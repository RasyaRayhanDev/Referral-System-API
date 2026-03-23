module.exports = (sequelize, Sequelize) => {
    const ReferralCode = sequelize.define('referral_codes', {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            field: 'user_id',
            references: {
                model: 'users',
                key: 'id'
            }
        },
        code: {
            type: Sequelize.STRING(20),
            unique: true,
            allowNull: false
        },
        isActive: {
            type: Sequelize.BOOLEAN,
            defaultValue: true,
            field: 'is_active'
        },
        expiresAt: {
            type: Sequelize.DATE,
            field: 'expires_at'
        },
        maxUses: {
            type: Sequelize.INTEGER,
            field: 'max_uses'
        },
        currentUses: {
            type: Sequelize.INTEGER,
            defaultValue: 0,
            field: 'current_uses'
        }
    }, {
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    });

    return ReferralCode;
};
