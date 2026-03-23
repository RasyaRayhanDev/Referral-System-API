module.exports = (sequelize, Sequelize) => {
    const RewardRule = sequelize.define('reward_rules', {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        campaignId: {
            type: Sequelize.INTEGER,
            field: 'campaign_id',
            references: {
                model: 'campaigns',
                key: 'id'
            }
        },
        ruleType: {
            type: Sequelize.STRING(50),
            allowNull: false,
            field: 'rule_type'
        },
        triggerEvent: {
            type: Sequelize.STRING(50),
            allowNull: false,
            field: 'trigger_event'
        },
        pointsAmount: {
            type: Sequelize.INTEGER,
            allowNull: false,
            field: 'points_amount'
        },
        minAccountAgeDays: {
            type: Sequelize.INTEGER,
            defaultValue: 0,
            field: 'min_account_age_days'
        },
        isActive: {
            type: Sequelize.BOOLEAN,
            defaultValue: true,
            field: 'is_active'
        }
    }, {
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    });

    return RewardRule;
};
