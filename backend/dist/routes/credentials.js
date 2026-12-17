"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.credentialsRoutes = credentialsRoutes;
const credentials_js_1 = require("../controllers/credentials.js");
const auth_js_1 = require("../middleware/auth.js");
async function credentialsRoutes(fastify) {
    fastify.get('/credentials', { preHandler: auth_js_1.authMiddleware }, credentials_js_1.getCredentials);
    fastify.post('/credentials', { preHandler: auth_js_1.authMiddleware }, credentials_js_1.createCredential);
    fastify.put('/credentials/:id', { preHandler: auth_js_1.authMiddleware }, credentials_js_1.updateCredential);
    fastify.delete('/credentials/:id', { preHandler: auth_js_1.authMiddleware }, credentials_js_1.deleteCredential);
}
//# sourceMappingURL=credentials.js.map