"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.plansRoutes = plansRoutes;
const plans_js_1 = require("../controllers/plans.js");
const auth_js_1 = require("../middleware/auth.js");
async function plansRoutes(fastify) {
    fastify.get('/plans', { preHandler: [auth_js_1.authMiddleware, auth_js_1.superadminMiddleware] }, plans_js_1.getPlans);
    fastify.post('/plans', { preHandler: [auth_js_1.authMiddleware, auth_js_1.superadminMiddleware] }, plans_js_1.createPlan);
    fastify.put('/plans/:id', { preHandler: [auth_js_1.authMiddleware, auth_js_1.superadminMiddleware] }, plans_js_1.updatePlan);
    fastify.delete('/plans/:id', { preHandler: [auth_js_1.authMiddleware, auth_js_1.superadminMiddleware] }, plans_js_1.deletePlan);
}
//# sourceMappingURL=plans.js.map