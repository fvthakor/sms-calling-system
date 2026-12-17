"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const jwt_1 = __importDefault(require("@fastify/jwt"));
const index_js_1 = __importDefault(require("./config/index.js"));
const index_js_2 = __importDefault(require("./models/index.js"));
const auth_js_1 = require("./routes/auth.js");
const plans_js_1 = require("./routes/plans.js");
const credentials_js_1 = require("./routes/credentials.js");
const sms_js_1 = require("./routes/sms.js");
const calls_js_1 = require("./routes/calls.js");
const credits_js_1 = require("./routes/credits.js");
const usage_js_1 = require("./routes/usage.js");
const app = (0, fastify_1.default)({
    logger: true,
});
async function start() {
    try {
        await app.register(cors_1.default, {
            origin: index_js_1.default.FRONTEND_URL,
            credentials: true,
        });
        await app.register(jwt_1.default, {
            secret: index_js_1.default.JWT_SECRET,
            sign: {
                expiresIn: index_js_1.default.JWT_EXPIRES_IN,
            },
        });
        await app.register(auth_js_1.authRoutes, { prefix: '/api/auth' });
        await app.register(plans_js_1.plansRoutes, { prefix: '/api' });
        await app.register(credentials_js_1.credentialsRoutes, { prefix: '/api' });
        await app.register(sms_js_1.smsRoutes, { prefix: '/api' });
        await app.register(calls_js_1.callsRoutes, { prefix: '/api' });
        await app.register(credits_js_1.creditsRoutes, { prefix: '/api' });
        await app.register(usage_js_1.usageRoutes, { prefix: '/api' });
        app.get('/health', async () => {
            return { status: 'ok', timestamp: new Date().toISOString() };
        });
        await index_js_2.default.$connect();
        console.log('Database connected');
        await app.listen({ port: index_js_1.default.PORT, host: '0.0.0.0' });
        console.log(`Server running on port ${index_js_1.default.PORT}`);
    }
    catch (err) {
        app.log.error(err);
        process.exit(1);
    }
}
start();
//# sourceMappingURL=index.js.map