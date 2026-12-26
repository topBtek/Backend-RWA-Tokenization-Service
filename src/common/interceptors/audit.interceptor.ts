import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { AuditService } from '../../modules/audit/audit.service';
import { AuditAction } from '../enums';
import { RequestUser } from '../interfaces/request-user.interface';

const METHOD_ACTION: Record<string, AuditAction> = {
  POST: AuditAction.CREATE,
  PATCH: AuditAction.UPDATE,
  PUT: AuditAction.UPDATE,
  DELETE: AuditAction.DELETE,
};

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<{
      method: string;
      originalUrl: string;
      user?: RequestUser;
      ip?: string;
      headers: Record<string, string | string[] | undefined>;
    }>();

    const action = METHOD_ACTION[request.method];
    if (!action) {
      return next.handle();
    }

    return next.handle().pipe(
      tap((result) => {
        void this.auditService.record({
          actorId: request.user?.id,
          action,
          resource: context.getClass().name,
          resourceId: (result as { id?: string } | undefined)?.id,
          metadata: {
            path: request.originalUrl,
            method: request.method,
          },
          ipAddress: request.ip,
          userAgent: String(request.headers['user-agent'] ?? ''),
        });
      }),
    );
  }
}
