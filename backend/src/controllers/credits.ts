import { z } from 'zod';
import { FastifyRequest, FastifyReply } from 'fastify';
import prisma from '../models/index.js';
import { success, error } from '../utils/response.js';
import { TransactionType, TransactionStatus } from '@prisma/client';

const addCreditsSchema = z.object({
  amount: z.number().positive(),
});

export async function addCredits(request: FastifyRequest, reply: FastifyReply) {
  const parsed = addCreditsSchema.parse(request.body);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: request.user.id },
      data: { credits: { increment: parsed.amount } },
    }),
    prisma.transaction.create({
      data: {
        userId: request.user.id,
        amount: parsed.amount,
        type: TransactionType.CREDIT_PURCHASE,
        status: TransactionStatus.COMPLETED,
      },
    }),
  ]);

  const user = await prisma.user.findUnique({
    where: { id: request.user.id },
  });

  return reply.send(success({ credits: user?.credits }, 'Credits added'));
}

export async function getCredits(request: FastifyRequest, reply: FastifyReply) {
  const user = await prisma.user.findUnique({
    where: { id: request.user.id },
    include: {
      transactions: {
        orderBy: { createdAt: 'desc' },
        take: 50,
      },
    },
  });

  if (!user) {
    return reply.status(404).send(error('User not found'));
  }

  return reply.send(success({
    credits: user.credits,
    transactions: user.transactions,
  }));
}