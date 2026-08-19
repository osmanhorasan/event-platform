import { LoggerService } from '@nestjs/common';
export interface LogContext {
    requestId?: string;
    userId?: string;
    action?: string;
    [key: string]: unknown;
}
export declare class AppLoggerService implements LoggerService {
    private formatMessage;
    log(message: string, context?: LogContext): void;
    error(message: string, trace?: string, context?: LogContext): void;
    warn(message: string, context?: LogContext): void;
    debug(message: string, context?: LogContext): void;
    verbose(message: string, context?: LogContext): void;
}
