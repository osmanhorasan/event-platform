import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { EmailService } from '../email/email.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtService } from '@nestjs/jwt';
type SessionInfo = {
    ipAddress?: string;
    userAgent?: string | null;
    deviceName?: string | null;
};
export declare class AuthService {
    private readonly prisma;
    private readonly jwt;
    private readonly redis;
    private readonly email;
    constructor(prisma: PrismaService, jwt: JwtService, redis: RedisService, email: EmailService);
    private generateRefreshToken;
    private hashRefreshToken;
    getSessions(userId: string): Promise<{
        id: string;
        createdAt: Date;
        ipAddress: string | null;
        userAgent: string | null;
        deviceName: string | null;
        expiresAt: Date;
        lastUsedAt: Date | null;
    }[]>;
    register(dto: RegisterDto): Promise<{
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
        role: import("@prisma/client").$Enums.UserRole;
        createdAt: Date;
    }>;
    login(dto: LoginDto, sessionInfo: SessionInfo): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
            role: import("@prisma/client").$Enums.UserRole;
        };
    }>;
    refresh(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
            role: import("@prisma/client").$Enums.UserRole;
        };
    }>;
    logout(refreshToken: string): Promise<{
        message: string;
    }>;
    revokeSession(userId: string, sessionId: string): Promise<{
        message: string;
    }>;
    logoutAll(userId: string): Promise<{
        message: string;
        count: number;
    }>;
    forgotPassword(email: string): Promise<{
        message: string;
    }>;
    resetPassword(token: string, newPassword: string): Promise<{
        message: string;
    }>;
    sendVerificationEmail(userId: string): Promise<{
        message: string;
        token?: undefined;
    } | {
        message: string;
        token: string;
    }>;
    verifyEmail(token: string): Promise<{
        message: string;
    }>;
}
export {};
