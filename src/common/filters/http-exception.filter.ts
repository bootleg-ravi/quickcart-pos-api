import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { QueryFailedError } from 'typeorm';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'An unexpected error occurred.';
    let errors: string[] = ['Please try again or contact the administrator.'];

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
        errors = [body];
      } else {
        const b = body as { message?: string | string[]; errors?: string[] };
        if (Array.isArray(b.message)) {
          message = 'Validation failed.';
          errors = b.message;
        } else {
          message = b.message ?? exception.message;
          errors = b.errors ?? [message];
        }
      }
      if (statusCode === HttpStatus.TOO_MANY_REQUESTS) {
        message = 'Too many requests.';
        errors = ['Too many login attempts from this address. Try again later.'];
      }
    } else if (exception instanceof QueryFailedError) {
      const code = (exception as any).driverError?.code as string | undefined;
      if (code === 'ER_DUP_ENTRY') {
        statusCode = HttpStatus.CONFLICT;
        message = 'Duplicate value.';
        errors = ['A record with the same unique value already exists.'];
      } else if (code?.startsWith('ER_ROW_IS_REFERENCED')) {
        statusCode = HttpStatus.CONFLICT;
        message = 'Record is in use.';
        errors = ['The record is referenced by other records.'];
      } else if (code === 'ER_CHECK_CONSTRAINT_VIOLATED' || code === 'ER_CONSTRAINT_FAILED') {
        statusCode = HttpStatus.BAD_REQUEST;
        message = 'Validation failed.';
        errors = ['A value breaks a database rule.'];
      } else {
        this.logger.error(exception.message);
      }
    } else {
      this.logger.error(exception);
    }

    res.status(statusCode).json({
      success: false,
      statusCode,
      message,
      errors,
      timestamp: new Date().toISOString(),
    });
  }
}
