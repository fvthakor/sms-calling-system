"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initiateCallHandler = initiateCallHandler;
exports.endCallHandler = endCallHandler;
exports.getCallHistoryHandler = getCallHistoryHandler;
const zod_1 = require("zod");
const index_js_1 = __importDefault(require("../models/index.js"));
const twilio_js_1 = require("../services/twilio.js");
const response_js_1 = require("../utils/response.js");
const index_js_2 = __importDefault(require("../config/index.js"));
const initiateCallSchema = zod_1.z.object({
    credentialId: zod_1.z.string(),
    to: zod_1.z.string().min(1),
});
const endCallSchema = zod_1.z.object({
    callSid: zod_1.z.string(),
    duration: zod_1.z.number().positive(),
});
async function initiateCallHandler(request, reply) {
    const parsed = initiateCallSchema.parse(request.body);
    const user = await index_js_1.default.user.findUnique({
        where: { id: request.user.id },
    });
    if (!user) {
        return reply.status(404).send((0, response_js_1.error)('User not found'));
    }
    if (user.credits < index_js_2.default.COSTS.CALL_PER_MINUTE) {
        return reply.status(400).send((0, response_js_1.error)('Insufficient credits'));
    }
    try {
        const result = await (0, twilio_js_1.initiateCall)(request.user.id, parsed.credentialId, parsed.to);
        return reply.send((0, response_js_1.success)(result, 'Call initiated'));
    }
    catch (err) {
        return reply.status(400).send((0, response_js_1.error)(err.message));
    }
}
async function endCallHandler(request, reply) {
    const parsed = endCallSchema.parse(request.body);
    try {
        const result = await (0, twilio_js_1.endCall)(request.user.id, parsed.callSid, parsed.duration);
        return reply.send((0, response_js_1.success)(result, 'Call ended'));
    }
    catch (err) {
        return reply.status(400).send((0, response_js_1.error)(err.message));
    }
}
async function getCallHistoryHandler(request, reply) {
    const history = await (0, twilio_js_1.getCallHistory)(request.user.id);
    return reply.send((0, response_js_1.success)(history));
}
//# sourceMappingURL=calls.js.map