module.exports = (sequelize, Sequelize) => {
    const PointLedger = sequelize.define('point_ledger', {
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
        referralId: {
            type: Sequelize.INTEGER,
            field: 'referral_id',
            references: {
                model: 'referrals',
                key: 'id'
            }
        },
        rewardRuleId: {
            type: Sequelize.INTEGER,
            field: 'reward_rule_id',
            references: {
                model: 'reward_rules',
                key: 'id'
            }
        },
        points: {
            type: Sequelize.INTEGER,
            allowNull: false
        },
        transactionType: {
            type: Sequelize.ENUM('earned', 'claimed', 'deducted', 'expired', 'frozen', 'refunded'),
            allowNull: false,
            field: 'transaction_type'
        },
        description: {
            type: Sequelize.TEXT
        }
    }, {
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    });

    return PointLedger;
};
