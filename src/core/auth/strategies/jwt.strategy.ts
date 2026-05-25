import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../../infrastructure/database/prisma.service';
import { AuthenticatedUser } from '../../../shared/interfaces/authenticated-request.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        process.env.JWT_SECRET || 'hospital_monolith_secret_key_2026',
    });
  }

  async validate(payload: any): Promise<AuthenticatedUser> {
    const userId = BigInt(payload.sub);
    const user = await this.prisma.user.findFirst({
      where: {
        id: userId,
        isActive: true,
        deletedAt: null,
      },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException(
        'User is suspended, deleted or not found',
      );
    }

    const roles = user.userRoles.map((ur) => ur.role.code);

    return {
      id: user.id.toString(),
      email: user.email,
      organizationId: user.organizationId.toString(),
      branchId: user.branchId?.toString(),
      roles,
      permissions: [], // Will be resolved dynamically by RbacGuard
    };
  }
}
