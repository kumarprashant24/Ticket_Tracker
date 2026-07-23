import { env } from './env';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const levels: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function shouldLog(level: LogLevel): boolean {
  return levels[level] >= levels[env.LOG_LEVEL];
}

export const logger = {
  debug: (message: string, meta?: Record<string, unknown>) => {
    if (shouldLog('debug')) console.debug(message, meta ?? '');
  },
  info: (message: string, meta?: Record<string, unknown>) => {
    if (shouldLog('info')) console.info(message, meta ?? '');
  },
  warn: (message: string, meta?: Record<string, unknown>) => {
    if (shouldLog('warn')) console.warn(message, meta ?? '');
  },
  error: (message: string, meta?: Record<string, unknown>) => {
    if (shouldLog('error')) console.error(message, meta ?? '');
  },
};
