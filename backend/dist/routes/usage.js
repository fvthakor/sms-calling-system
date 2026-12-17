"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usageRoutes = usageRoutes;
const usage_js_1 = require("../controllers/usage.js");
const auth_js_1 = require("../middleware/auth.js");
async function usageRoutes(fastify) {
    fastify.get('/usage', { preHandler: auth_js_1.authMiddleware }, usage_js_1.getUsage);
    fastify.get('/usage/history', { preHandler: auth_js_1.authMiddleware }, usage_js_1.getUsageHistory);
    fastify.get('/admin/usage', { preHandler: [auth_js_1.authMiddleware, auth_js_1.superadminMiddleware] }, usage_js_1.getAllUsage);
    fastify.get('/admin/users', { preHandler: [auth_js_1.authMiddleware, auth_js_1.superadminMiddleware] }, usage_js_1.getAllUsers);
}
//# sourceMappingURL=usage.js.map