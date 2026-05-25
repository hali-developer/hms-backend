import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from './audit.service';
import { AuthenticatedRequest } from '../../shared/interfaces/authenticated-request.interface';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<AuthenticatedRequest>();

    // Only audit mutating methods
    const method = request.method;
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return next.handle();
    }

    const path = request.url;
    const ip =
      request.ip ||
      request.headers['x-forwarded-for']?.toString() ||
      '127.0.0.1';
    const userAgent = request.headers['user-agent'] || 'Unknown';
    const user = request.user;

    // Parse entity from URL path: e.g. "/patients/v1/..." -> "patients"
    const pathParts = path.split('?')[0].split('/').filter(Boolean);
    const entityType = pathParts[1] || pathParts[0] || 'UnknownEntity';

    let action = 'UNKNOWN';
    if (method === 'POST') action = 'CREATE';
    if (method === 'PUT' || method === 'PATCH') action = 'UPDATE';
    if (method === 'DELETE') action = 'DELETE';

    const requestBody = { ...request.body };
    if (requestBody.password) {
      requestBody.password = '********'; // sanitize password
    }
    if (requestBody.passwordHash) {
      requestBody.passwordHash = '********';
    }

    return next.handle().pipe(
      tap({
        next: (responseBody) => {
          const userId = user?.id ? BigInt(user.id) : undefined;
          const organizationId = user?.organizationId
            ? BigInt(user.organizationId)
            : undefined;
          const branchId = user?.branchId ? BigInt(user.branchId) : undefined;

          // Attempt to extract entityId from path or response
          const entityId =
            request.params?.id ||
            responseBody?.id ||
            responseBody?.data?.id ||
            'N/A';

          this.auditService.log({
            userId,
            organizationId,
            branchId,
            entityType,
            entityId: entityId.toString(),
            action: `${action}_${entityType.toUpperCase()}`,
            oldValue: undefined, // previous values could be retrieved via Prisma hooks in the service layer if needed
            newValue: requestBody,
            ipAddress: ip,
            userAgent,
            deviceInfo: undefined,
            metadata: {
              path,
              method,
              statusCode: ctx.getResponse().statusCode,
            },
          });
        },
      }),
    );
  }
}
