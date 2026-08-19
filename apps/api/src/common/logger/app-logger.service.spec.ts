import { describe, it, expect } from 'vitest';

describe('AppLoggerService', () => {
  it('should format log message as JSON', async () => {
    const { AppLoggerService } = await import('./app-logger.service');
    const logger = new AppLoggerService();

    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    logger.log('test message', { requestId: '123', userId: 'user-1' });

    expect(consoleSpy).toHaveBeenCalled();
    const output = JSON.parse(consoleSpy.mock.calls[0][0]);
    expect(output.level).toBe('info');
    expect(output.message).toBe('test message');
    expect(output.requestId).toBe('123');
    expect(output.userId).toBe('user-1');
    expect(output.timestamp).toBeDefined();

    consoleSpy.mockRestore();
  });

  it('should format error message with trace', async () => {
    const { AppLoggerService } = await import('./app-logger.service');
    const logger = new AppLoggerService();

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    logger.error('error message', 'stack trace', { requestId: '456' });

    expect(consoleSpy).toHaveBeenCalled();
    const output = JSON.parse(consoleSpy.mock.calls[0][0]);
    expect(output.level).toBe('error');
    expect(output.message).toBe('error message');
    expect(output.trace).toBe('stack trace');
    expect(output.requestId).toBe('456');

    consoleSpy.mockRestore();
  });

  it('should format warn message', async () => {
    const { AppLoggerService } = await import('./app-logger.service');
    const logger = new AppLoggerService();

    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    logger.warn('warn message');

    expect(consoleSpy).toHaveBeenCalled();
    const output = JSON.parse(consoleSpy.mock.calls[0][0]);
    expect(output.level).toBe('warn');
    expect(output.message).toBe('warn message');

    consoleSpy.mockRestore();
  });
});
