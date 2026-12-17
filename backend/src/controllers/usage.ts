import { z } from 'zod';
import { FastifyRequest, FastifyReply } from 'fastify';
import prisma from '../models/index.js';
import { success, error } from '../utils/response.js';
import { UsageType } from '@prisma/client';

interface QueryParams {
  startDate?: string;
  endDate?: string;
}

const getUsageSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export async function getUsage(request: FastifyRequest, reply: FastifyReply) {
  const query = request.query as QueryParams;
  const where: any = { userId: (request.user as any).id };

  if (query.startDate || query.endDate) {
    where.createdAt = {};
    if (query.startDate) {
      where.createdAt.gte = new Date(query.startDate);
    }
    if (query.endDate) {
      where.createdAt.lte = new Date(query.endDate);
    }
  }

  const usage = await prisma.usageLog.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  const stats = {
    totalSms: 0,
    totalCalls: 0,
    smsCost: 0,
    callCost: 0,
  };

  usage.forEach(log => {
    if (log.type === UsageType.SMS) {
      stats.totalSms += log.amount;
      stats.smsCost += log.cost;
    } else {
      stats.totalCalls += log.amount;
      stats.callCost += log.cost;
    }
  });

  return reply.send(success({
    stats,
    usage: usage.slice(0, 50),
  }));
}

export async function getUsageHistory(request: FastifyRequest, reply: FastifyReply) {
  const usage = await prisma.usageLog.findMany({
    where: { userId: (request.user as any).id },
    orderBy: { createdAt: 'desc' },
  });

  return reply.send(success(usage));
}

export async function getAllUsage(request: FastifyRequest, reply: FastifyReply) {
  const query = request.query as QueryParams;
  const where: any = {};

  if (query.startDate || query.endDate) {
    where.createdAt = {};
    if (query.startDate) {
      where.createdAt.gte = new Date(query.startDate);
    }
    if (query.endDate) {
      where.createdAt.lte = new Date(query.endDate);
    }
  }

  const usage = await prisma.usageLog.findMany({
    where,
    include: { user: { select: { id: true, email: true, name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, credits: true },
  });

  const stats = {
    totalUsers: users.length,
    totalSms: 0,
    totalCalls: 0,
    smsCost: 0,
    callCost: 0,
  };

  usage.forEach(log => {
    if (log.type === UsageType.SMS) {
      stats.totalSms += log.amount;
      stats.smsCost += log.cost;
    } else {
      stats.totalCalls += log.amount;
      stats.callCost += log.cost;
    }
  });

  return reply.send(success({
    stats,
    usage,
    users,
  }));
}

export async function getAllUsers(request: FastifyRequest, reply: FastifyReply) {
  const users = await prisma.user.findMany({
    include: { plan: true },
    orderBy: { createdAt: 'desc' },
  });

  return reply.send(success(users));
}