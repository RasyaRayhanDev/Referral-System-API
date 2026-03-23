module.exports = (sequelize, Sequelize) => {
    const Campaign = sequelize.define('campaigns', {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: Sequelize.STRING(255),
            allowNull: false
        },
        description: {
            type: Sequelize.TEXT
        },
        isActive: {
            type: Sequelize.BOOLEAN,
            defaultValue: true,
            field: 'is_active'
        },
        startDate: {
            type: Sequelize.DATE,
            field: 'start_date'
        },
        endDate: {
            type: Sequelize.DATE,
            field: 'end_date'
        }
    }, {
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false
    });

    return Campaign;
};
