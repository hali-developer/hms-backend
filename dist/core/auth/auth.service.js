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
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const event_emitter_1 = require("@nestjs/event-emitter");
const bcrypt = __importStar(require("bcrypt"));
let AuthService = class AuthService {
    prisma;
    jwtService;
    eventEmitter;
    constructor(prisma, jwtService, eventEmitter) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.eventEmitter = eventEmitter;
    }
    async register(dto) {
        const orgId = BigInt(dto.organizationId);
        const organization = await this.prisma.organization.findUnique({
            where: { id: orgId },
        });
        if (!organization) {
            throw new common_1.NotFoundException(`Organization with ID ${dto.organizationId} not found`);
        }
        const existing = await this.prisma.user.findFirst({
            where: {
                organizationId: orgId,
                email: dto.email,
                deletedAt: null,
            },
        });
        if (existing) {
            throw new common_1.ConflictException(`User with email ${dto.email} already exists in this organization`);
        }
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const user = await this.prisma.$transaction(async (tx) => {
            const newUser = await tx.user.create({
                data: {
                    organizationId: orgId,
                    email: dto.email,
                    phone: dto.phone,
                    passwordHash,
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    isActive: true,
                    branchId: dto.branchId ? BigInt(dto.branchId) : null,
                },
            });
            let defaultRole = await tx.role.findFirst({
                where: {
                    organizationId: orgId,
                    code: 'staff',
                    deletedAt: null,
                },
            });
            if (!defaultRole) {
                defaultRole = await tx.role.create({
                    data: {
                        organizationId: orgId,
                        name: 'Staff Member',
                        code: 'staff',
                        description: 'Default staff role',
                        isSystem: true,
                    },
                });
            }
            await tx.userRole.create({
                data: {
                    userId: newUser.id,
                    roleId: defaultRole.id,
                    branchId: dto.branchId ? BigInt(dto.branchId) : null,
                },
            });
            return newUser;
        });
        this.eventEmitter.emit('user.registered', user);
        return {
            success: true,
            message: 'User registered successfully',
            data: {
                id: user.id.toString(),
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
            },
        };
    }
    async login(dto, ipAddress, userAgent) {
        const user = await this.prisma.user.findFirst({
            where: {
                email: dto.email,
                deletedAt: null,
            },
            include: {
                organization: true,
                userRoles: {
                    include: {
                        role: true,
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (!user.isActive) {
            throw new common_1.UnauthorizedException('Your account has been deactivated');
        }
        const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const { accessToken, refreshToken, expiresAt } = await this.generateTokens(user);
        await this.prisma.userSession.create({
            data: {
                userId: user.id,
                refreshToken,
                ipAddress,
                userAgent,
                expiresAt,
            },
        });
        await this.prisma.user.update({
            where: { id: user.id },
            data: {
                lastLoginAt: new Date(),
                lastLoginIp: ipAddress,
            },
        });
        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id.toString(),
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                organizationId: user.organizationId.toString(),
                organizationName: user.organization.name,
                branchId: user.branchId?.toString(),
                roles: user.userRoles.map((ur) => ur.role.code),
            },
        };
    }
    async refreshToken(dto) {
        const session = await this.prisma.userSession.findUnique({
            where: { refreshToken: dto.refreshToken },
            include: {
                user: {
                    include: {
                        userRoles: {
                            include: {
                                role: true,
                            },
                        },
                    },
                },
            },
        });
        if (!session || session.isRevoked || session.expiresAt < new Date()) {
            throw new common_1.UnauthorizedException('Refresh token is invalid, revoked or expired');
        }
        const user = session.user;
        const { accessToken } = await this.generateTokens(user);
        return {
            accessToken,
        };
    }
    async logout(dto) {
        await this.prisma.userSession.updateMany({
            where: { refreshToken: dto.refreshToken },
            data: { isRevoked: true },
        });
        return { success: true, message: 'Logged out successfully' };
    }
    async getProfile(userId) {
        const user = await this.prisma.user.findFirst({
            where: {
                id: userId,
                deletedAt: null,
            },
            include: {
                organization: true,
                userRoles: {
                    include: {
                        role: true,
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User profile not found');
        }
        return {
            id: user.id.toString(),
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            avatarUrl: user.avatarUrl,
            organizationId: user.organizationId.toString(),
            organizationName: user.organization.name,
            branchId: user.branchId?.toString(),
            roles: user.userRoles.map((ur) => ur.role.code),
        };
    }
    async changePassword(userId, dto) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const isPasswordValid = await bcrypt.compare(dto.oldPassword, user.passwordHash);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid old password');
        }
        const passwordHash = await bcrypt.hash(dto.newPassword, 10);
        await this.prisma.user.update({
            where: { id: userId },
            data: { passwordHash },
        });
        return { success: true, message: 'Password updated successfully' };
    }
    async generateTokens(user) {
        const payload = {
            email: user.email,
            sub: user.id.toString(),
            org: user.organizationId.toString(),
            branch: user.branchId?.toString(),
        };
        const accessToken = this.jwtService.sign(payload, {
            expiresIn: '15m',
        });
        const refreshToken = this.jwtService.sign(payload, {
            expiresIn: '7d',
            secret: process.env.REFRESH_SECRET || 'hospital_monolith_refresh_key_2026',
        });
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        return {
            accessToken,
            refreshToken,
            expiresAt,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        event_emitter_1.EventEmitter2])
], AuthService);
//# sourceMappingURL=auth.service.js.map