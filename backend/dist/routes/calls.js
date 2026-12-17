"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.callsRoutes = callsRoutes;
const calls_js_1 = require("../controllers/calls.js");
const auth_js_1 = require("../middleware/auth.js");
async function callsRoutes(fastify) {
    fastify.post('/calls/initiate', { preHandler: auth_js_1.authMiddleware }, calls_js_1.initiateCallHandler);
    fastify.post('/calls/end', { preHandler: auth_js_1.authMiddleware }, calls_js_1.endCallHandler);
    fastify.get('/calls/history', { preHandler: auth_js_1.authMiddleware }, calls_js_1.getCallHistoryHandler);
}
//# sourceMappingURL=calls.js.map