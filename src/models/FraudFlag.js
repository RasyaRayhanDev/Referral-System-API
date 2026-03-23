module.exports = (sequelize, Sequelize) => {
    const FraudFlag = sequelize.define('fraud_flags', {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userId: {
            type: Sequelize.INTEGER,
            field: 'user_id',
            references: {
                model: 'users',
                key: 'id'
            }
        },
        referralId: {
            type: Sequelize.INTEGER,
            field: 'referral_id',
            references: {
                model: 'referrals',
                key: 'id'
            }
        },
        flagType: {
            type: Sequelize.STRING(50),
            allowNull: false,
            field: 'flag_type'
        },
        severity: {
            type: Sequelize.ENUM('low', 'medium', 'high', 'critical'),
            allowNull: false
        },
        description: {
            type: Sequelize.TEXT
        },
        ipAddress: {
            type: Sequelize.STRING(45),
            field: 'ip_address'
        },
        deviceFingerprint: {
            type: Sequelize.STRING(255),
            field: 'device_fingerprint'
        },
        isResolved: {
            type: Sequelize.BOOLEAN,
            defaultValue: false,
            field: 'is_resolved'
        },
        resolvedAt: {
            type: Sequelize.DATE,
            field: 'resolved_at'
        },
        resolvedBy: {
            type: Sequelize.INTEGER,
            field: 'resolved_by',
            references: {
                model: 'users',
                key: 'id'
            }
        }
    }, {
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    });

    return FraudFlag;
};
