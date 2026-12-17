import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { FastifyRequest, FastifyReply } from 'fastify';
import prisma from '../models/index.js';
import config from '../config/index.js';
import { success, error } from '../utils/response.js';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function register(request: FastifyRequest, reply: FastifyReply) {
  const parsed = registerSchema.parse(request.body);
  
  const existing = await prisma.user.findUnique({
    where: { email: parsed.email },
  });

  if (existing) {
    return reply.status(400).send(error('Email already registered'));
  }

  const hashedPassword = await bcrypt.hash(parsed.password, 10);

  const user = await prisma.user.create({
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

  return reply.send(success({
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

export async function login(request: FastifyRequest, reply: FastifyReply) {
  const parsed = loginSchema.parse(request.body);

  const user = await prisma.user.findUnique({
    where: { email: parsed.email },
  });

  if (!user) {
    return reply.status(401).send(error('Invalid credentials'));
  }

  const valid = await bcrypt.compare(parsed.password, user.password);

  if (!valid) {
    return reply.status(401).send(error('Invalid credentials'));
  }

  const token = reply.jwtSign({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    credits: user.credits,
  });

  return reply.send(success({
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

export async function getMe(request: FastifyRequest, reply: FastifyReply) {
  const user = await prisma.user.findUnique({
    where: { id: request.user.id },
    include: { plan: true },
  });

  if (!user) {
    return reply.status(404).send(error('User not found'));
  }

  return reply.send(success({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    credits: user.credits,
    plan: user.plan,
    createdAt: user.createdAt,
  }));
}