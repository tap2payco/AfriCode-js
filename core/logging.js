const isTestEnvironment = () =>
  Boolean(globalThis.__AFRICODE_TEST__ || globalThis.__AFRICODE_SILENT_LOGS__);

export function frameworkLog(level, ...args) {
  if (isTestEnvironment()) {
    return;
  }

  const logger = console[level] || console.log;
  logger.call(console, ...args);
}

export function isFrameworkLoggingMuted() {
  return isTestEnvironment();
}

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };

function defaultWrite(level, line) {
  if (isTestEnvironment()) {
    return;
  }
  if (level === 'error' || level === 'warn') {
    console.error(line);
  } else {
    console.log(line);
  }
}

function serializeError(error) {
  return { name: error.name, message: error.message, stack: error.stack };
}

function formatPretty(level, msg, fields) {
  const extras = Object.entries(fields)
    .map(([key, value]) => `${key}=${typeof value === 'object' ? JSON.stringify(value) : value}`)
    .join(' ');
  return `${new Date().toISOString()} ${level.toUpperCase().padEnd(5)} ${msg}${extras ? ' ' + extras : ''}`;
}

/**
 * Create a structured logger.
 *
 * `json` writes one JSON object per line ({ time, level, msg, ...fields }), the
 * shape log collectors such as Loki, CloudWatch or Datadog ingest directly.
 * `pretty` writes a readable line for local development.
 *
 * @param {{ format?: 'json' | 'pretty', level?: 'debug' | 'info' | 'warn' | 'error',
 *   fields?: Record<string, unknown>, write?: (level: string, line: string) => void }} [options]
 */
export function createLogger(options = {}) {
  const {
    format = process.env.NODE_ENV === 'production' ? 'json' : 'pretty',
    level = process.env.AFRICODE_LOG_LEVEL || 'info',
    fields: baseFields = {},
    write = defaultWrite,
  } = options;
  const threshold = LEVELS[level] ?? LEVELS.info;

  function log(entryLevel, msg, fields = {}) {
    if ((LEVELS[entryLevel] ?? LEVELS.info) < threshold) {
      return;
    }
    const merged = { ...baseFields, ...fields };
    for (const [key, value] of Object.entries(merged)) {
      if (value instanceof Error) {
        merged[key] = serializeError(value);
      }
    }
    const line =
      format === 'json'
        ? JSON.stringify({ time: new Date().toISOString(), level: entryLevel, msg, ...merged })
        : formatPretty(entryLevel, msg, merged);
    write(entryLevel, line);
  }

  return {
    format,
    level,
    debug: (msg, fields) => log('debug', msg, fields),
    info: (msg, fields) => log('info', msg, fields),
    warn: (msg, fields) => log('warn', msg, fields),
    error: (msg, fields) => log('error', msg, fields),
    /** A logger that adds `fields` to every entry. */
    child: (fields) => createLogger({ format, level, write, fields: { ...baseFields, ...fields } }),
  };
}
