"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.getMe = getMe;
const zod_1 = require("zod");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const index_js_1 = __importDefault(require("../models/index.js"));
const response_js_1 = require("../utils/response.js");
const registerSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
    name: zod_1.z.string().min(1),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string(),
});
async function register(request, reply) {
    const parsed = registerSchema.parse(request.body);
    const existing = await index_js_1.default.user.findUnique({
        where: { email: parsed.email },
    });
    if (existing) {
        return reply.status(400).send((0, response_js_1.error)('Email already registered'));
    }
    const hashedPassword = await bcryptjs_1.default.hash(parsed.password, 10);
    const user = await index_js_1.default.user.create({
        data: {
            email: parsed.email,
            password: hashedPassword,
            name: parsed.name,
        },
    });
    const token = reply.jwtSign({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        credits: user.credits,
    });
    return reply.send((0, response_js_1.success)({
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            credits: user.credits,
        },
        token,
    }, 'Registration successful'));
}
async function login(request, reply) {
    const parsed = loginSchema.parse(request.body);
    const user = await index_js_1.default.user.findUnique({
        where: { email: parsed.email },
    });
    if (!user) {
        return reply.status(401).send((0, response_js_1.error)('Invalid credentials'));
    }
    const valid = await bcryptjs_1.default.compare(parsed.password, user.password);
    if (!valid) {
        return reply.status(401).send((0, response_js_1.error)('Invalid credentials'));
    }
    const token = reply.jwtSign({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        credits: user.credits,
    });
    return reply.send((0, response_js_1.success)({
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            credits: user.credits,
        },
        token,
    }, 'Login successful'));
}
async function getMe(request, reply) {
    const user = await index_js_1.default.user.findUnique({
        where: { id: request.user.id },
        include: { plan: true },
    });
    if (!user) {
        return reply.status(404).send((0, response_js_1.error)('User not found'));
    }
    return reply.send((0, response_js_1.success)({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        credits: user.credits,
        plan: user.plan,
        createdAt: user.createdAt,
    }));
}
//# sourceMappingURL=auth.js.map