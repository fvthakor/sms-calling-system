"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSmsHandler = sendSmsHandler;
exports.getSmsHistoryHandler = getSmsHistoryHandler;
const zod_1 = require("zod");
const index_js_1 = __importDefault(require("../models/index.js"));
const twilio_js_1 = require("../services/twilio.js");
const response_js_1 = require("../utils/response.js");
const index_js_2 = __importDefault(require("../config/index.js"));
const sendSmsSchema = zod_1.z.object({
    credentialId: zod_1.z.string(),
    to: zod_1.z.string().min(1),
    body: zod_1.z.string().min(1).max(1600),
});
async function sendSmsHandler(request, reply) {
    const parsed = sendSmsSchema.parse(request.body);
    const user = await index_js_1.default.user.findUnique({
        where: { id: request.user.id },
    });
    if (!user) {
        return reply.status(404).send((0, response_js_1.error)('User not found'));
    }
    if (user.credits < index_js_2.default.COSTS.SMS_PER_UNIT) {
        return reply.status(400).send((0, response_js_1.error)('Insufficient credits'));
    }
    try {
        const result = await (0, twilio_js_1.sendSms)(request.user.id, parsed.credentialId, parsed.to, parsed.body);
        return reply.send((0, response_js_1.success)(result, 'SMS sent successfully'));
    }
    catch (err) {
        return reply.status(400).send((0, response_js_1.error)(err.message));
    }
}
async function getSmsHistoryHandler(request, reply) {
    const history = await (0, twilio_js_1.getSmsHistory)(request.user.id);
    return reply.send((0, response_js_1.success)(history));
}
//# sourceMappingURL=sms.js.map