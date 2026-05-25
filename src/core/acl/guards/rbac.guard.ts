import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AclService } from '../acl.service';
import { PERMISSIONS_KEY } from '../../../shared/decorators/permissions.decorator';
import { AuthenticatedRequest } from '../../../shared/interfaces/authenticated-request.interface';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly aclService: AclService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException(
        'User session is missing or unauthenticated',
      );
    }

    // Support super admin bypass
    if (user.roles.includes('super_admin') || user.roles.includes('admin')) {
      return true;
    }

    const userPermissions = await this.aclService.getUserPermissions(
      BigInt(user.id),
    );

    const hasAllPermissions = requiredPermissions.every((perm) =>
      userPermissions.includes(perm),
    );

    if (!hasAllPermissions) {
      throw new ForbiddenException(
        `Insufficient privileges. Required: ${requiredPermissions.join(', ')}`,
      );
    }

    // Append resolved permissions to request user for later usage in controllers
    request.user.permissions = userPermissions;

    return true;
  }
}
