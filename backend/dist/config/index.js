"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = {
    DATABASE_URL: process.env.DATABASE_URL || 'mongodb://localhost:27017/sms-calling',
    JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '15m',
    REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
    ENCRYPTION_KEY: process.env.ENCRYPTION_KEY || 'your-32-char-encryption-key!',
    PORT: parseInt(process.env.PORT || '3001'),
    FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
    COSTS: {
        SMS_PER_UNIT: parseFloat(process.env.SMS_COST || '0.01'),
        CALL_PER_MINUTE: parseFloat(process.env.CALL_COST || '0.05'),
    },
};
//# sourceMappingURL=index.js.map