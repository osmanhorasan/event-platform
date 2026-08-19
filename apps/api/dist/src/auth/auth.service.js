"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const argon2 = __importStar(require("argon2"));
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
const email_service_1 = require("../email/email.service");
const jwt_1 = require("@nestjs/jwt");
const node_crypto_1 = require("node:crypto");
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60;
let AuthService = class AuthService {
    prisma;
    jwt;
    redis;
    email;
    constructor(prisma, jwt, redis, email) {
        this.prisma = prisma;
        this.jwt = jwt;
        this.redis = redis;
        this.email = email;
    }
    generateRefreshToken() {
        return (0, node_crypto_1.randomBytes)(64).toString('base64url');
    }
    hashRefreshToken(token) {
        return (0, node_crypto_1.createHash)('sha256').update(token).digest('hex');
    }
    async getSessions(userId) {
        return this.prisma.userSession.findMany({
            where: {
                userId,
                revokedAt: null,
                expiresAt: {
                    gt: new Date(),
                },
            },
            orderBy: {
                lastUsedAt: 'desc',
            },
            select: {
                id: true,
                ipAddress: true,
                userAgent: true,
                deviceName: true,
                lastUsedAt: true,
                createdAt: true,
                expiresAt: true,
            },
        });
    }
    async register(dto) {
        const existingUser = await this.prisma.user.findUnique({
            where: {
                email: dto.email,
            },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Email already registered');
        }
        const passwordHash = await argon2.hash(dto.password);
        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                passwordHash,
                firstName: dto.firstName,
                lastName: dto.lastName,
            },
        });
        this.email.sendWelcome(user.email, user.firstName ?? 'Kullanici').catch(() => { });
        const verificationResult = await this.sendVerificationEmail(user.id);
        if (verificationResult.token) {
            this.email.sendEmailVerification(user.email, user.firstName ?? 'Kullanici', verificationResult.token).catch(() => { });
        }
        return {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            createdAt: user.createdAt,
        };
    }
    async login(dto, sessionInfo) {
        const lockoutKey = `login_attempts:${dto.email}`;
        const attempts = await this.redis.get(lockoutKey);
        if (attempts && parseInt(attempts, 10) >= MAX_LOGIN_ATTEMPTS) {
            const ttl = await this.redis.getTTL(lockoutKey);
            throw new common_1.UnauthorizedException(`Hesabiniz kitlendi. ${Math.ceil(ttl / 60)} dakika sonra tekrar deneyin.`);
        }
        const user = await this.prisma.user.findUnique({
            where: {
                email: dto.email,
            },
        });
        if (!user) {
            await this.redis.increment(lockoutKey);
            await this.redis.setWithExpiry(lockoutKey, '1', LOCKOUT_DURATION);
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (!user.isActive) {
            throw new common_1.UnauthorizedException('User account is inactive');
        }
        const passwordValid = await argon2.verify(user.passwordHash, dto.password);
        if (!passwordValid) {
            const currentAttempts = await this.redis.increment(lockoutKey);
            if (currentAttempts === 1) {
                await this.redis.setWithExpiry(lockoutKey, '1', LOCKOUT_DURATION);
            }
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        await this.redis.del(lockoutKey);
        const accessToken = await this.jwt.signAsync({
            sub: user.id,
            email: user.email,
            role: user.role,
            type: 'access',
        });
        const refreshToken = this.generateRefreshToken();
        const refreshTokenHash = this.hashRefreshToken(refreshToken);
        const refreshTokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await this.prisma.userSession.create({
            data: {
                userId: user.id,
                refreshTokenHash,
                expiresAt: refreshTokenExpiresAt,
                ipAddress: sessionInfo.ipAddress ?? null,
                userAgent: sessionInfo.userAgent ?? null,
                deviceName: sessionInfo.deviceName ?? null,
                lastUsedAt: new Date(),
            },
        });
        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
        };
    }
    async refresh(refreshToken) {
        const refreshTokenHash = this.hashRefreshToken(refreshToken);
        const session = await this.prisma.userSession.findFirst({
            where: {
                refreshTokenHash,
                revokedAt: null,
                expiresAt: {
                    gt: new Date(),
                },
            },
            include: {
                user: true,
            },
        });
        if (!session || !session.user.isActive) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const user = session.user;
        await this.prisma.userSession.update({
            where: {
                id: session.id,
            },
            data: {
                revokedAt: new Date(),
            },
        });
        const accessToken = await this.jwt.signAsync({
            sub: user.id,
            email: user.email,
            role: user.role,
            type: 'access',
        });
        const newRefreshToken = this.generateRefreshToken();
        const newRefreshTokenHash = this.hashRefreshToken(newRefreshToken);
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await this.prisma.userSession.create({
            data: {
                userId: user.id,
                refreshTokenHash: newRefreshTokenHash,
                expiresAt,
                ipAddress: session.ipAddress,
                userAgent: session.userAgent,
                deviceName: session.deviceName,
                lastUsedAt: new Date(),
            },
        });
        return {
            accessToken,
            refreshToken: newRefreshToken,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
        };
    }
    async logout(refreshToken) {
        const refreshTokenHash = this.hashRefreshToken(refreshToken);
        const session = await this.prisma.userSession.findFirst({
            where: {
                refreshTokenHash,
                revokedAt: null,
            },
        });
        if (session) {
            await this.prisma.userSession.update({
                where: {
                    id: session.id,
                },
                data: {
                    revokedAt: new Date(),
                },
            });
        }
        return {
            message: 'Logged out successfully',
        };
    }
    async revokeSession(userId, sessionId) {
        const session = await this.prisma.userSession.findFirst({
            where: {
                id: sessionId,
                userId,
                revokedAt: null,
            },
        });
        if (!session) {
            throw new common_1.UnauthorizedException('Session not found');
        }
        await this.prisma.userSession.update({
            where: {
                id: session.id,
            },
            data: {
                revokedAt: new Date(),
            },
        });
        return {
            message: 'Session revoked successfully',
        };
    }
    async logoutAll(userId) {
        const result = await this.prisma.userSession.updateMany({
            where: {
                userId,
                revokedAt: null,
            },
            data: {
                revokedAt: new Date(),
            },
        });
        return {
            message: 'All sessions revoked successfully',
            count: result.count,
        };
    }
    async forgotPassword(email) {
        const user = await this.prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            return { message: 'If the email exists, a reset link has been sent' };
        }
        const token = (0, node_crypto_1.randomBytes)(32).toString('hex');
        const tokenHash = (0, node_crypto_1.createHash)('sha256').update(token).digest('hex');
        await this.prisma.passwordReset.deleteMany({
            where: { userId: user.id, usedAt: null },
        });
        await this.prisma.passwordReset.create({
            data: {
                userId: user.id,
                tokenHash,
                expiresAt: new Date(Date.now() + 60 * 60 * 1000),
            },
        });
        this.email.sendPasswordReset(user.email, user.firstName ?? 'Kullanici', token).catch(() => { });
        return {
            message: 'If the email exists, a reset link has been sent',
        };
    }
    async resetPassword(token, newPassword) {
        const tokenHash = (0, node_crypto_1.createHash)('sha256').update(token).digest('hex');
        const resetRecord = await this.prisma.passwordReset.findFirst({
            where: {
                tokenHash,
                usedAt: null,
                expiresAt: { gt: new Date() },
            },
            include: { user: true },
        });
        if (!resetRecord) {
            throw new common_1.UnauthorizedException('Invalid or expired reset token');
        }
        const passwordHash = await argon2.hash(newPassword);
        await this.prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: resetRecord.userId },
                data: { passwordHash },
            });
            await tx.passwordReset.update({
                where: { id: resetRecord.id },
                data: { usedAt: new Date() },
            });
            await tx.userSession.updateMany({
                where: { userId: resetRecord.userId, revokedAt: null },
                data: { revokedAt: new Date() },
            });
        });
        return { message: 'Password reset successfully' };
    }
    async sendVerificationEmail(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.emailVerifiedAt) {
            return { message: 'Email already verified' };
        }
        const token = (0, node_crypto_1.randomBytes)(32).toString('hex');
        const tokenHash = (0, node_crypto_1.createHash)('sha256').update(token).digest('hex');
        await this.prisma.emailVerification.deleteMany({
            where: { userId: user.id, usedAt: null },
        });
        await this.prisma.emailVerification.create({
            data: {
                userId: user.id,
                tokenHash,
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
            },
        });
        return {
            message: 'Verification email sent',
            token,
        };
    }
    async verifyEmail(token) {
        const tokenHash = (0, node_crypto_1.createHash)('sha256').update(token).digest('hex');
        const verification = await this.prisma.emailVerification.findFirst({
            where: {
                tokenHash,
                usedAt: null,
                expiresAt: { gt: new Date() },
            },
        });
        if (!verification) {
            throw new common_1.UnauthorizedException('Invalid or expired verification token');
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: verification.userId },
                data: { emailVerifiedAt: new Date() },
            });
            await tx.emailVerification.update({
                where: { id: verification.id },
                data: { usedAt: new Date() },
            });
        });
        return { message: 'Email verified successfully' };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        redis_service_1.RedisService,
        email_service_1.EmailService])
], AuthService);
//# sourceMappingURL=auth.service.js.map