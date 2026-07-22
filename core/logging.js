const isTestEnvironment = () => Boolean(globalThis.__AFRICODE_TEST__ || globalThis.__AFRICODE_SILENT_LOGS__);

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
