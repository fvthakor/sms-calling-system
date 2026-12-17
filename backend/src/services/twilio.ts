import Twilio from 'twilio';
import { decrypt } from './crypto.js';
import config from '../config/index.js';
import prisma from '../models/index.js';
import { UsageType, TransactionType, TransactionStatus } from '@prisma/client';

interface TwilioCredential {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
}

export async function sendSms(
  userId: string,
  credentialId: string,
  to: string,
  body: string
) {
  const credential = await prisma.twilioCredential.findFirst({
    where: { id: credentialId, userId, isActive: true },
  });

  if (!credential) {
    throw new Error('Invalid or inactive credential');
  }

  const authToken = decrypt(credential.authToken);
  const client = Twilio(credential.accountSid, authToken);

  const message = await client.messages.create({
    body,
    from: credential.phoneNumber,
    to,
  });

  const cost = config.COSTS.SMS_PER_UNIT;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { credits: { decrement: cost } },
    }),
    prisma.usageLog.create({
      data: {
        userId,
        type: UsageType.SMS,
        amount: 1,
        cost,
        creditsUsed: cost,
        description: `SMS to ${to}: ${message.sid}`,
      },
    }),
    prisma.transaction.create({
      data: {
        userId,
        amount: cost,
        type: TransactionType.CREDIT_USAGE,
        status: TransactionStatus.COMPLETED,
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

export async function getSmsHistory(userId: string) {
  return prisma.usageLog.findMany({
    where: { userId, type: UsageType.SMS },
    orderBy: { createdAt: 'desc' },
  });
}

export async function initiateCall(
  userId: string,
  credentialId: string,
  to: string
) {
  const credential = await prisma.twilioCredential.findFirst({
    where: { id: credentialId, userId, isActive: true },
  });

  if (!credential) {
    throw new Error('Invalid or inactive credential');
  }

  const authToken = decrypt(credential.authToken);
  const client = Twilio(credential.accountSid, authToken);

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

export async function endCall(userId: string, callSid: string, duration: number) {
  const cost = duration * config.COSTS.CALL_PER_MINUTE;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { credits: { decrement: cost } },
    }),
    prisma.usageLog.create({
      data: {
        userId,
        type: UsageType.CALL,
        amount: duration,
        cost,
        creditsUsed: cost,
        description: `Call ${callSid}`,
      },
    }),
    prisma.transaction.create({
      data: {
        userId,
        amount: cost,
        type: TransactionType.CREDIT_USAGE,
        status: TransactionStatus.COMPLETED,
        description: `Call ${callSid} - ${duration} min`,
      },
    }),
  ]);

  return { sid: callSid, duration, cost };
}

export async function getCallHistory(userId: string) {
  return prisma.usageLog.findMany({
    where: { userId, type: UsageType.CALL },
    orderBy: { createdAt: 'desc' },
  });
}