const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { Client } = require('pg');
require('dotenv').config();

const db = require('./models');
const authRoutes = require('./routes/authRoutes');
const referralRoutes = require('./routes/referralRoutes');
const pointsRoutes = require('./routes/pointsRoutes');
const claimRoutes = require('./routes/claimRoutes');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP'
});

app.use('/api/', limiter);

const initializeDatabase = async () => {
    const client = new Client({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: 'postgres'
    });

    try {
        await client.connect();
        
        const checkDb = await client.query(
            `SELECT 1 FROM pg_database WHERE datname = $1`,
            [process.env.DB_NAME]
        );

        if (checkDb.rowCount === 0) {
            await client.query(`CREATE DATABASE ${process.env.DB_NAME}`);
            console.log(`Database '${process.env.DB_NAME}' created successfully`);
        }

        await client.end();

        await db.sequelize.sync({ alter: false });
        console.log('Database tables synced successfully');

        const campaignExists = await db.Campaign.findOne({ 
            where: { name: 'Default Referral Campaign' } 
        });

        if (!campaignExists) {
            console.log('Seeding default data...');

            const campaign = await db.Campaign.create({
                name: 'Default Referral Campaign',
                description: 'Standard referral rewards program',
                isActive: true
            });

            await db.RewardRule.bulkCreate([
                {
                    campaignId: campaign.id,
                    ruleType: 'signup_reward',
                    triggerEvent: 'email_verified',
                    pointsAmount: 50,
                    minAccountAgeDays: 0,
                    isActive: true
                },
                {
                    campaignId: campaign.id,
                    ruleType: 'activation_reward',
                    triggerEvent: 'account_active_7_days',
                    pointsAmount: 100,
                    minAccountAgeDays: 7,
                    isActive: true
                },
                {
                    campaignId: campaign.id,
                    ruleType: 'onboarding_reward',
                    triggerEvent: 'profile_completed',
                    pointsAmount: 75,
                    minAccountAgeDays: 0,
                    isActive: true
                }
            ]);

            console.log('Default data seeded successfully');
        }
    } catch (error) {
        console.error('Database initialization error:', error);
        process.exit(1);
    }
};

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/referrals', referralRoutes);
app.use('/api/points', pointsRoutes);
app.use('/api/claims', claimRoutes);

app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

const PORT = process.env.APP_PORT || 3000;

initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV}`);
    });
});

module.exports = app;
