"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSms = sendSms;
exports.getSmsHistory = getSmsHistory;
exports.initiateCall = initiateCall;
exports.endCall = endCall;
exports.getCallHistory = getCallHistory;
const twilio_1 = __importDefault(require("twilio"));
const crypto_js_1 = require("./crypto.js");
const index_js_1 = __importDefault(require("../config/index.js"));
const index_js_2 = __importDefault(require("../models/index.js"));
const client_1 = require("@prisma/client");
async function sendSms(userId, credentialId, to, body) {
    const credential = await index_js_2.default.twilioCredential.findFirst({
        where: { id: credentialId, userId, isActive: true },
    });
    if (!credential) {
        throw new Error('Invalid or inactive credential');
    }
    const authToken = (0, crypto_js_1.decrypt)(credential.authToken);
    const client = (0, twilio_1.default)(credential.accountSid, authToken);
    const message = await client.messages.create({
        body,
        from: credential.phoneNumber,
        to,
    });
    const cost = index_js_1.default.COSTS.SMS_PER_UNIT;
    await index_js_2.default.$transaction([
        index_js_2.default.user.update({
            where: { id: userId },
            data: { credits: { decrement: cost } },
        }),
        index_js_2.default.usageLog.create({
            data: {
                userId,
                type: client_1.UsageType.SMS,
                amount: 1,
                cost,
                creditsUsed: cost,
                description: `SMS to ${to}: ${message.sid}`,
            },
        }),
        index_js_2.default.transaction.create({
            data: {
                userId,
                amount: cost,
                type: client_1.TransactionType.CREDIT_USAGE,
                status: client_1.TransactionStatus.COMPLETED,
                description: `SMS to ${to}`,
            },
        }),
    ]);
    return {
        sid: message.sid,
        status: message.status,
        cost,
    };
}
async function getSmsHistory(userId) {
    return index_js_2.default.usageLog.findMany({
        where: { userId, type: client_1.UsageType.SMS },
        orderBy: { createdAt: 'desc' },
    });
}
async function initiateCall(userId, credentialId, to) {
    const credential = await index_js_2.default.twilioCredential.findFirst({
        where: { id: credentialId, userId, isActive: true },
    });
    if (!credential) {
        throw new Error('Invalid or inactive credential');
    }
    const authToken = (0, crypto_js_1.decrypt)(credential.authToken);
    const client = (0, twilio_1.default)(credential.accountSid, authToken);
    const call = await client.calls.create({
        url: 'http://twimlbin.com/execute-twiml-placeholder',
        from: credential.phoneNumber,
        to,
    });
    return {
        sid: call.sid,
        status: call.status,
        from: credential.phoneNumber,
        to,
    };
}
async function endCall(userId, callSid, duration) {
    const cost = duration * index_js_1.default.COSTS.CALL_PER_MINUTE;
    await index_js_2.default.$transaction([
        index_js_2.default.user.update({
            where: { id: userId },
            data: { credits: { decrement: cost } },
        }),
        index_js_2.default.usageLog.create({
            data: {
                userId,
                type: client_1.UsageType.CALL,
                amount: duration,
                cost,
                creditsUsed: cost,
                description: `Call ${callSid}`,
            },
        }),
        index_js_2.default.transaction.create({
            data: {
                userId,
                amount: cost,
                type: client_1.TransactionType.CREDIT_USAGE,
                status: client_1.TransactionStatus.COMPLETED,
                description: `Call ${callSid} - ${duration} min`,
            },
        }),
    ]);
    return { sid: callSid, duration, cost };
}
async function getCallHistory(userId) {
    return index_js_2.default.usageLog.findMany({
        where: { userId, type: client_1.UsageType.CALL },
        orderBy: { createdAt: 'desc' },
    });
}
//# sourceMappingURL=twilio.js.map