"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.creditsRoutes = creditsRoutes;
const credits_js_1 = require("../controllers/credits.js");
const auth_js_1 = require("../middleware/auth.js");
async function creditsRoutes(fastify) {
    fastify.post('/credits/add', { preHandler: auth_js_1.authMiddleware }, credits_js_1.addCredits);
    fastify.get('/credits', { preHandler: auth_js_1.authMiddleware }, credits_js_1.getCredits);
}
//# sourceMappingURL=credits.js.map