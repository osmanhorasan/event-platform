import type { AuthenticatedRequest } from './types/authenticated-request';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import type { Request } from 'express';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { LogoutDto } from './dto/logout.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
        role: import("@prisma/client").$Enums.UserRole;
        createdAt: Date;
    }>;
    login(dto: LoginDto, request: Request): Promise<{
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
    me(request: Request): Express.User | undefined;
    getSessions(request: AuthenticatedRequest): Promise<{
        id: string;
        ipAddress: string | null;
        userAgent: string | null;
        deviceName: string | null;
        expiresAt: Date;
        lastUsedAt: Date | null;
        createdAt: Date;
    }[]>;
    revokeSession(request: AuthenticatedRequest, sessionId: string): Promise<{
        message: string;
    }>;
    refresh(dto: RefreshTokenDto): Promise<{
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
    logout(dto: LogoutDto): Promise<{
        message: string;
    }>;
    logoutAll(request: AuthenticatedRequest): Promise<{
        message: string;
        count: number;
    }>;
}
