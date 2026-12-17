# SMS & Calling System - Technical Specification

## Project Overview

- **Project Name**: SMS Calling System
- **Type**: Full-stack web application
- **Core Functionality**: Multi-tenant SMS and calling platform using Twilio with credit-based billing and plan limits
- **Target Users**: Businesses needing SMS/call capabilities with their own Twilio accounts

## Technology Stack

### Backend
- **Framework**: Fastify
- **ORM**: Prisma
- **Database**: MongoDB
- **Auth**: JWT (email/password)
- **Real-time**: Socket.io
- **Validation**: Zod

### Frontend
- **Framework**: Next.js 14 (App Router)
- **UI**: shadcn/ui + Tailwind CSS
- **State**: TanStack Query
- **Forms**: React Hook Form + Zod

## Project Structure

```
sms-calling-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── index.ts          # Environment config
│   │   ├── controllers/
│   │   │   ├── auth.ts
│   │   │   ├── plans.ts
│   │   │   ├── credentials.ts
│   │   │   ├── sms.ts
│   │   │   ├── calls.ts
│   │   │   ├── credits.ts
│   │   │   └── usage.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   └── validate.ts
│   │   ├── models/
│   │   │   └── index.ts          # Prisma client
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── plans.ts
│   │   │   ├── credentials.ts
│   │   │   ├── sms.ts
│   │   │   ├── calls.ts
│   │   │   ├── credits.ts
│   │   │   └── usage.ts
│   │   ├── services/
│   │   │   ├── twilio.ts
│   │   │   ├── crypto.ts
│   │   │   └── socket.ts
│   │   ├── sockets/
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   └── response.ts
│   │   └── index.ts              # App entry
│   ├── prisma/
│   │   └── schema.prisma
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/               # shadcn components
│   │   │   ├── layout/
│   │   │   └── dashboard/
│   │   ├── hooks/
│   │   │   └── use-auth.ts
│   │   ├── lib/
│   │   │   ├── api.ts
│   │   │   ├── utils.ts
│   │   │   └── auth-provider.tsx
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/
│   │   │   │   └── register/
│   │   │   ├── (dashboard)/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── sms/
│   │   │   │   ├── calls/
│   │   │   │   ├── credentials/
│   │   │   │   ├── credits/
│   │   │   │   └── settings/
│   │   │   ├── (admin)/
│   │   │   │   ├── admin/
│   │   │   │   ├── plans/
│   │   │   │   ├── users/
│   │   │   │   └── usage/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   └── components.json
│   ├── package.json
│   ├── tailwind.config.ts
│   └── tsconfig.json
└── README.md
```

## Database Schema

### Models

```prisma
// User - Main user model
model User {
  id                String   @id @default(auto()) @map("_id") @db.ObjectId
  email             String   @unique
  password          String
  name              String
  role              Role     @default(USER)
  credits           Float    @default(0)
  planId            String?  @db.ObjectId
  plan              Plan?    @relation(fields: [planId], references: [id])
  twilioCredentials TwilioCredential[]
  usageLogs         UsageLog[]
  transactions      Transaction[]
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}

enum Role {
  SUPERADMIN
  USER
}

// Plan - Subscription plans
model Plan {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  name        String
  description String?
  smsLimit    Int      @default(0)          // 0 = unlimited
  callLimit   Int      @default(0)          // 0 = unlimited
  price       Float    @default(0)
  isActive    Boolean  @default(true)
  users       User[]
  createdAt   DateTime @default(now())
}

// TwilioCredential - User's Twilio credentials
model TwilioCredential {
  id            String   @id @default(auto()) @map("_id") @db.ObjectId
  userId        String   @db.ObjectId
  user          User     @relation(fields: [userId], references: [id])
  accountSid    String
  authToken     String   // encrypted
  phoneNumber   String
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

// UsageLog - Track usage
model UsageLog {
  id          String     @id @default(auto()) @map("_id") @db.ObjectId
  userId      String     @db.ObjectId
  user        User       @relation(fields: [userId], references: [id])
  type        UsageType
  amount      Float
  cost        Float
  creditsUsed Float
  description String?
  createdAt   DateTime   @default(now())
}

enum UsageType {
  SMS
  CALL
}

// Transaction - Credit transactions
model Transaction {
  id          String           @id @default(auto()) @map("_id") @db.ObjectId
  userId      String           @db.ObjectId
  user        User             @relation(fields: [userId], references: [id])
  amount      Float
  type        TransactionType
  status      TransactionStatus @default(PENDING)
  createdAt   DateTime         @default(now())
}

enum TransactionType {
  CREDIT_PURCHASE
  CREDIT_USAGE
  REFUND
}

enum TransactionStatus {
  PENDING
  COMPLETED
  FAILED
}
```

## API Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | Public | Register new user |
| POST | /api/auth/login | Public | Login, returns JWT |
| GET | /api/auth/me | User | Get current user |

### Plans (Superadmin Only)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/plans | Superadmin | List all plans |
| POST | /api/plans | Superadmin | Create plan |
| PUT | /api/plans/:id | Superadmin | Update plan |
| DELETE | /api/plans/:id | Superadmin | Delete plan |

### Twilio Credentials
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/credentials | User | List user's credentials |
| POST | /api/credentials | User | Add credential |
| PUT | /api/credentials/:id | User | Update credential |
| DELETE | /api/credentials/:id | User | Delete credential |

### SMS
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/sms/send | User | Send SMS |
| GET | /api/sms/history | User | SMS history |

### Calls
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/calls/initiate | User | Initiate call |
| POST | /api/calls/end | User | End call |
| GET | /api/calls/history | User | Call history |

### Credits
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/credits/add | User | Add credits |
| GET | /api/credits | User | Get balance & history |

### Usage
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/usage | User | Current usage stats |
| GET | /api/usage/history | User | Usage history |

## Cost Configuration

```typescript
// Default costs (can be made configurable)
const COSTS = {
  SMS_PER_UNIT: 0.01,
  CALL_PER_MINUTE: 0.05,
};
```

## Encryption

Twilio auth tokens are encrypted using AES-256-GCM:
- Key derived from `ENCRYPTION_KEY` environment variable
- Each token has unique IV
- IV + encrypted data stored as single string

## Socket.io Events

### Client -> Server
| Event | Data | Description |
|-------|------|-------------|
| call:join | { callId } | Join call room |

### Server -> Client
| Event | Data | Description |
|-------|------|-------------|
| call:status | { callId, status } | Call status update |
| call:ended | { callId, duration } | Call ended |

## Frontend Pages

### Public
- `/login` - Login page
- `/register` - Registration page

### User Dashboard
- `/dashboard` - Overview with credits & usage
- `/dashboard/sms` - Send SMS interface
- `/dashboard/calls` - Make calls interface
- `/dashboard/credentials` - Manage Twilio credentials
- `/dashboard/credits` - Buy credits
- `/dashboard/settings` - User settings

### Admin
- `/admin` - Admin dashboard
- `/admin/plans` - Manage plans
- `/admin/users` - Manage users
- `/admin/usage` - System-wide usage analytics

## Environment Variables

### Backend
```
DATABASE_URL=mongodb://localhost:27017/sms-calling
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
ENCRYPTION_KEY=your-32-char-encryption-key
PORT=3001
FRONTEND_URL=http://localhost:3000
```

### Frontend
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

## Acceptance Criteria

1. Users can register/login with email/password
2. Users can add multiple Twilio credentials (encrypted)
3. Users can send SMS using their Twilio credentials
4. Users can make calls using their Twilio credentials
5. Credits are deducted per SMS/call
6. Superadmin can create/edit/delete plans
7. Superadmin can view all users and usage
8. Real-time call status via Socket.io
9. All credentials encrypted at rest
