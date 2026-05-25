import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EVENT_PATIENT_CREATED } from '../../shared/constants/events.constants';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async register(dto: RegisterDto) {
    const orgId = BigInt(dto.organizationId);

    // Verify organization exists
    const organization = await this.prisma.organization.findUnique({
      where: { id: orgId },
    });
    if (!organization) {
      throw new NotFoundException(
        `Organization with ID ${dto.organizationId} not found`,
      );
    }

    // Check if user already exists in this organization
    const existing = await this.prisma.user.findFirst({
      where: {
        organizationId: orgId,
        email: dto.email,
        deletedAt: null,
      },
    });
    if (existing) {
      throw new ConflictException(
        `User with email ${dto.email} already exists in this organization`,
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(dto.password, 10);

    // Create user in transaction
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

      // Find or create a default "User" role for this organization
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

      // Assign default role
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

  async login(dto: LoginDto, ipAddress?: string, userAgent?: string) {
    // We search across all organizations for this email to authenticate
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
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account has been deactivated');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate tokens
    const { accessToken, refreshToken, expiresAt } =
      await this.generateTokens(user);

    // Save refresh token session in database
    await this.prisma.userSession.create({
      data: {
        userId: user.id,
        refreshToken,
        ipAddress,
        userAgent,
        expiresAt,
      },
    });

    // Update last login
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

  async refreshToken(dto: RefreshTokenDto) {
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
      throw new UnauthorizedException(
        'Refresh token is invalid, revoked or expired',
      );
    }

    // Generate new access token
    const user = session.user;
    const { accessToken } = await this.generateTokens(user);

    return {
      accessToken,
    };
  }

  async logout(dto: RefreshTokenDto) {
    await this.prisma.userSession.updateMany({
      where: { refreshToken: dto.refreshToken },
      data: { isRevoked: true },
    });

    return { success: true, message: 'Logged out successfully' };
  }

  async getProfile(userId: bigint) {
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
      throw new NotFoundException('User profile not found');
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

  async changePassword(userId: bigint, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(
      dto.oldPassword,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid old password');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    return { success: true, message: 'Password updated successfully' };
  }

  private async generateTokens(user: any) {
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
      secret:
        process.env.REFRESH_SECRET || 'hospital_monolith_refresh_key_2026',
    });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

    return {
      accessToken,
      refreshToken,
      expiresAt,
    };
  }
}
