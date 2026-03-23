module.exports = (sequelize, Sequelize) => {
    const RewardClaim = sequelize.define('reward_claims', {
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
        pointsClaimed: {
            type: Sequelize.INTEGER,
            allowNull: false,
            field: 'points_claimed'
        },
        status: {
            type: Sequelize.ENUM('pending', 'approved', 'rejected', 'processed'),
            defaultValue: 'pending'
        },
        claimType: {
            type: Sequelize.STRING(50),
            field: 'claim_type'
        },
        processedAt: {
            type: Sequelize.DATE,
            field: 'processed_at'
        },
        processedBy: {
            type: Sequelize.INTEGER,
            field: 'processed_by',
            references: {
                model: 'users',
                key: 'id'
            }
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

    return RewardClaim;
};
