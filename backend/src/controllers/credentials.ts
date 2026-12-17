import { z } from 'zod';
import { FastifyRequest, FastifyReply } from 'fastify';
import prisma from '../models/index.js';
import { encrypt, decrypt } from '../services/crypto.js';
import { success, error } from '../utils/response.js';

const credentialSchema = z.object({
  accountSid: z.string().min(1),
  authToken: z.string().min(1),
  phoneNumber: z.string().min(1),
  isActive: z.boolean().default(true),
});

const updateCredentialSchema = credentialSchema.partial();

export async function getCredentials(request: FastifyRequest, reply: FastifyReply) {
  const credentials = await prisma.twilioCredential.findMany({
    where: { userId: request.user.id },
    orderBy: { createdAt: 'desc' },
  });

  return reply.send(success(
    credentials.map(c => ({
      id: c.id,
      accountSid: c.accountSid,
      phoneNumber: c.phoneNumber,
      isActive: c.isActive,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }))
  ));
}

export async function createCredential(request: FastifyRequest, reply: FastifyReply) {
  const parsed = credentialSchema.parse(request.body);
  const encryptedToken = encrypt(parsed.authToken);

  const credential = await prisma.twilioCredential.create({
    data: {
      userId: request.user.id,
      accountSid: parsed.accountSid,
      authToken: encryptedToken,
      phoneNumber: parsed.phoneNumber,
      isActive: parsed.isActive,
    },
  });

  return reply.status(201).send(success({
    id: credential.id,
    accountSid: credential.accountSid,
    phoneNumber: credential.phoneNumber,
    isActive: credential.isActive,
    createdAt: credential.createdAt,
  }, 'Credential added'));
}

export async function updateCredential(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const parsed = updateCredentialSchema.parse(request.body);

  const existing = await prisma.twilioCredential.findFirst({
    where: { id, userId: request.user.id },
  });

  if (!existing) {
    return reply.status(404).send(error('Credential not found'));
  }

  const data: any = { ...parsed };
  if (parsed.authToken) {
    data.authToken = encrypt(parsed.authToken);
  }

  const credential = await prisma.twilioCredential.update({
    where: { id },
    data,
  });

  return reply.send(success({
    id: credential.id,
    accountSid: credential.accountSid,
    phoneNumber: credential.phoneNumber,
    isActive: credential.isActive,
    updatedAt: credential.updatedAt,
  }, 'Credential updated'));
}

export async function deleteCredential(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };

  const existing = await prisma.twilioCredential.findFirst({
    where: { id, userId: request.user.id },
  });

  if (!existing) {
    return reply.status(404).send(error('Credential not found'));
  }

  await prisma.twilioCredential.delete({
    where: { id },
  });

  return reply.send(success(null, 'Credential deleted'));
}