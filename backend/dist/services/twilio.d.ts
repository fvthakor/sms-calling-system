export declare function sendSms(userId: string, credentialId: string, to: string, body: string): Promise<{
    sid: string;
    status: import("twilio/lib/rest/api/v2010/account/message.js").MessageStatus;
    cost: number;
}>;
export declare function getSmsHistory(userId: string): Promise<{
    type: import(".prisma/client").$Enums.UsageType;
    id: string;
    createdAt: Date;
    description: string | null;
    userId: string;
    amount: number;
    cost: number;
    creditsUsed: number;
}[]>;
export declare function initiateCall(userId: string, credentialId: string, to: string): Promise<{
    sid: string;
    status: import("twilio/lib/rest/api/v2010/account/call.js").CallStatus;
    from: string;
    to: string;
}>;
export declare function endCall(userId: string, callSid: string, duration: number): Promise<{
    sid: string;
    duration: number;
    cost: number;
}>;
export declare function getCallHistory(userId: string): Promise<{
    type: import(".prisma/client").$Enums.UsageType;
    id: string;
    createdAt: Date;
    description: string | null;
    userId: string;
    amount: number;
    cost: number;
    creditsUsed: number;
}[]>;
//# sourceMappingURL=twilio.d.ts.map