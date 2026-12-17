"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = authRoutes;
const auth_js_1 = require("../controllers/auth.js");
const auth_js_2 = require("../middleware/auth.js");
async function authRoutes(fastify) {
    fastify.post('/register', auth_js_1.register);
    fastify.post('/login', auth_js_1.login);
    fastify.get('/me', { preHandler: auth_js_2.authMiddleware }, auth_js_1.getMe);
}
//# sourceMappingURL=auth.js.map