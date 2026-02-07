import chalk from 'chalk';
import { configure, format, transports } from 'winston';

import { config } from '@/config';

import type { MicroframeworkLoader, MicroframeworkSettings } from 'microframework-w3tec';

interface ILogInfo {
  level: unknown;
  message: unknown;
  timestamp?: unknown;
  scope?: unknown;
  [key: string]: any;
}

const nestLikeFormat = format.printf((info: ILogInfo) => {
  const level = String(info.level);
  const message = String(info.message);
  const timestamp = String(info.timestamp);
  const scope = info.scope ? String(info.scope) : undefined;

  const pid = process.pid;
  const appName = 'Express';

  const levelColors: Record<string, (text: string) => string> = {
    info: chalk.greenBright,
    error: chalk.redBright,
    warn: chalk.yellowBright,
    debug: chalk.blueBright,
  };

  const colorize = levelColors[level] || ((text: string) => text);

  const levelFormatted = level.toUpperCase().padStart(5);

  const colorizeMessage = levelColors[level] || ((text: string) => text);
  const scopeFormatted = scope ? chalk.yellow(`[${scope}]`) : '';

  return `[${chalk.greenBright(appName)}] ${chalk.whiteBright(pid.toString())} - ${chalk.whiteBright(timestamp)} ${colorize(levelFormatted)} ${scopeFormatted} ${colorizeMessage(message)}`;
});

export const winstonLoader: MicroframeworkLoader = (
  _settings: MicroframeworkSettings | undefined
) => {
  configure({
    transports: [
      new transports.Console({
        level: config.logging.level,
        handleExceptions: true,
        format: config.app.isDevelopment
          ? format.combine(format.timestamp({ format: 'MM/DD/YYYY, hh:mm:ss A' }), nestLikeFormat)
          : format.combine(format.json()),
      }),
    ],
  });
};
