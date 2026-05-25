import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '../dto/api-response.dto';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data) => {
        // If data is already wrapped or is a standard paginated response, don't double-wrap
        if (data && typeof data === 'object' && 'success' in data) {
          return data;
        }

        // Check if data is paginated (has data and meta properties)
        if (
          data &&
          typeof data === 'object' &&
          'data' in data &&
          'meta' in data
        ) {
          return {
            success: true,
            message: 'Operation successful',
            data: data.data,
            meta: data.meta,
          };
        }

        return {
          success: true,
          message: 'Operation successful',
          data,
        };
      }),
    );
  }
}
