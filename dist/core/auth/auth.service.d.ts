import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    private readonly eventEmitter;
    constructor(prisma: PrismaService, jwtService: JwtService, eventEmitter: EventEmitter2);
    register(dto: RegisterDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
    }>;
    login(dto: LoginDto, ipAddress?: string, userAgent?: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            organizationId: string;
            organizationName: string;
            branchId: string | undefined;
            roles: string[];
        };
    }>;
    refreshToken(dto: RefreshTokenDto): Promise<{
        accessToken: string;
    }>;
    logout(dto: RefreshTokenDto): Promise<{
        success: boolean;
        message: string;
    }>;
    getProfile(userId: bigint): Promise<{
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        phone: string | null;
        avatarUrl: string | null;
        organizationId: string;
        organizationName: string;
        branchId: string | undefined;
        roles: string[];
    }>;
    changePassword(userId: bigint, dto: ChangePasswordDto): Promise<{
        success: boolean;
        message: string;
    }>;
    private generateTokens;
}
