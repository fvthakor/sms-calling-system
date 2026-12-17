"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.smsRoutes = smsRoutes;
const sms_js_1 = require("../controllers/sms.js");
const auth_js_1 = require("../middleware/auth.js");
async function smsRoutes(fastify) {
    fastify.post('/sms/send', { preHandler: auth_js_1.authMiddleware }, sms_js_1.sendSmsHandler);
    fastify.get('/sms/history', { preHandler: auth_js_1.authMiddleware }, sms_js_1.getSmsHistoryHandler);
}
//# sourceMappingURL=sms.js.map