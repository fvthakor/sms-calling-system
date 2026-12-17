"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCredentials = getCredentials;
exports.createCredential = createCredential;
exports.updateCredential = updateCredential;
exports.deleteCredential = deleteCredential;
const zod_1 = require("zod");
const index_js_1 = __importDefault(require("../models/index.js"));
const crypto_js_1 = require("../services/crypto.js");
const response_js_1 = require("../utils/response.js");
const credentialSchema = zod_1.z.object({
    accountSid: zod_1.z.string().min(1),
    authToken: zod_1.z.string().min(1),
    phoneNumber: zod_1.z.string().min(1),
    isActive: zod_1.z.boolean().default(true),
});
const updateCredentialSchema = credentialSchema.partial();
async function getCredentials(request, reply) {
    const credentials = await index_js_1.default.twilioCredential.findMany({
        where: { userId: request.user.id },
        orderBy: { createdAt: 'desc' },
    });
    return reply.send((0, response_js_1.success)(credentials.map(c => ({
        id: c.id,
        accountSid: c.accountSid,
        phoneNumber: c.phoneNumber,
        isActive: c.isActive,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
    }))));
}
async function createCredential(request, reply) {
    const parsed = credentialSchema.parse(request.body);
    const encryptedToken = (0, crypto_js_1.encrypt)(parsed.authToken);
    const credential = await index_js_1.default.twilioCredential.create({
        data: {
            userId: request.user.id,
            accountSid: parsed.accountSid,
            authToken: encryptedToken,
            phoneNumber: parsed.phoneNumber,
            isActive: parsed.isActive,
        },
    });
    return reply.status(201).send((0, response_js_1.success)({
        id: credential.id,
        accountSid: credential.accountSid,
        phoneNumber: credential.phoneNumber,
        isActive: credential.isActive,
        createdAt: credential.createdAt,
    }, 'Credential added'));
}
async function updateCredential(request, reply) {
    const { id } = request.params;
    const parsed = updateCredentialSchema.parse(request.body);
    const existing = await index_js_1.default.twilioCredential.findFirst({
        where: { id, userId: request.user.id },
    });
    if (!existing) {
        return reply.status(404).send((0, response_js_1.error)('Credential not found'));
    }
    const data = { ...parsed };
    if (parsed.authToken) {
        data.authToken = (0, crypto_js_1.encrypt)(parsed.authToken);
    }
    const credential = await index_js_1.default.twilioCredential.update({
        where: { id },
        data,
    });
    return reply.send((0, response_js_1.success)({
        id: credential.id,
        accountSid: credential.accountSid,
        phoneNumber: credential.phoneNumber,
        isActive: credential.isActive,
        updatedAt: credential.updatedAt,
    }, 'Credential updated'));
}
async function deleteCredential(request, reply) {
    const { id } = request.params;
    const existing = await index_js_1.default.twilioCredential.findFirst({
        where: { id, userId: request.user.id },
    });
    if (!existing) {
        return reply.status(404).send((0, response_js_1.error)('Credential not found'));
    }
    await index_js_1.default.twilioCredential.delete({
        where: { id },
    });
    return reply.send((0, response_js_1.success)(null, 'Credential deleted'));
}
//# sourceMappingURL=credentials.js.map