module.exports = (sequelize, Sequelize) => {
    const Referral = sequelize.define('referrals', {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        referrerId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            field: 'referrer_id',
            references: {
                model: 'users',
                key: 'id'
            }
        },
        refereeId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            unique: true,
            field: 'referee_id',
            references: {
                model: 'users',
                key: 'id'
            }
        },
        referralCodeId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            field: 'referral_code_id',
            references: {
                model: 'referral_codes',
                key: 'id'
            }
        },
        status: {
            type: Sequelize.ENUM('pending', 'qualified', 'rejected', 'expired'),
            defaultValue: 'pending'
        },
        qualifiedAt: {
            type: Sequelize.DATE,
            field: 'qualified_at'
        },
        rejectionReason: {
            type: Sequelize.TEXT,
            field: 'rejection_reason'
        }
    }, {
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    });

    return Referral;
};
