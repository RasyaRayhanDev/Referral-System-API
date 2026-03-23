const sequelize = require('../config/database');
const Sequelize = require('sequelize');

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.User = require('./User')(sequelize, Sequelize);
db.ReferralCode = require('./ReferralCode')(sequelize, Sequelize);
db.Referral = require('./Referral')(sequelize, Sequelize);
db.Campaign = require('./Campaign')(sequelize, Sequelize);
db.RewardRule = require('./RewardRule')(sequelize, Sequelize);
db.PointLedger = require('./PointLedger')(sequelize, Sequelize);
db.RewardClaim = require('./RewardClaim')(sequelize, Sequelize);
db.FraudFlag = require('./FraudFlag')(sequelize, Sequelize);

db.User.hasMany(db.ReferralCode, { foreignKey: 'userId', as: 'referralCodes' });
db.ReferralCode.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

db.User.hasMany(db.Referral, { foreignKey: 'referrerId', as: 'referralsMade' });
db.User.hasMany(db.Referral, { foreignKey: 'refereeId', as: 'referralsReceived' });
db.Referral.belongsTo(db.User, { foreignKey: 'referrerId', as: 'referrer' });
db.Referral.belongsTo(db.User, { foreignKey: 'refereeId', as: 'referee' });
db.Referral.belongsTo(db.ReferralCode, { foreignKey: 'referralCodeId', as: 'referralCode' });

db.Campaign.hasMany(db.RewardRule, { foreignKey: 'campaignId', as: 'rules' });
db.RewardRule.belongsTo(db.Campaign, { foreignKey: 'campaignId', as: 'campaign' });

db.User.hasMany(db.PointLedger, { foreignKey: 'userId', as: 'pointTransactions' });
db.PointLedger.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });
db.PointLedger.belongsTo(db.Referral, { foreignKey: 'referralId', as: 'referral' });
db.PointLedger.belongsTo(db.RewardRule, { foreignKey: 'rewardRuleId', as: 'rewardRule' });

db.User.hasMany(db.RewardClaim, { foreignKey: 'userId', as: 'claims' });
db.RewardClaim.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });
db.RewardClaim.belongsTo(db.User, { foreignKey: 'processedBy', as: 'processor' });

db.User.hasMany(db.FraudFlag, { foreignKey: 'userId', as: 'fraudFlags' });
db.FraudFlag.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });
db.FraudFlag.belongsTo(db.Referral, { foreignKey: 'referralId', as: 'referral' });
db.FraudFlag.belongsTo(db.User, { foreignKey: 'resolvedBy', as: 'resolver' });

module.exports = db;
