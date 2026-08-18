import { User } from '@prisma/client';

declare global {
  namespace Express {
    interface User extends Pick<
      User,
      'id' | 'email' | 'firstName' | 'lastName' | 'role' | 'isActive'
    > {}
  }
}

export {};
