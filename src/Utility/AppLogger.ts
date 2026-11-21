import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

const LOG_FILE_NAME = "app-errors.log";
const MAX_LOG_SIZE = 1024 * 1024; // 1 MB

const logFile = new File(Paths.document, LOG_FILE_NAME);

// Serialize writes so simultaneous errors don't overwrite one another.
let writeQueue: Promise<void> = Promise.resolve();

export type ErrorDetails = {
  screen?: string;
  operation?: string;
  data?: unknown;
  [key: string]: unknown;
};

function normalizeError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack ?? null,
    };
  }

  return {
    name: "UnknownError",
    message: typeof error === "string" ? error : safeStringify(error),
    stack: null,
  };
}

function safeStringify(value: unknown): string {
  try {
    const result = JSON.stringify(value);
    return result ?? String(value);
  } catch {
    return String(value);
  }
}

async function writeEntry(
  level: "ERROR" | "UNEXPECTED" | "Information",
  message: string,
  details?: ErrorDetails,
  error?: unknown,
): Promise<void> {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(error !== undefined ? { error: normalizeError(error) } : {}),
    ...(details ? { details } : {}),
  };

  const line = JSON.stringify(entry) + "\n";

  writeQueue = writeQueue.then(async () => {
    try {
      if (!logFile.exists) {
        logFile.create({ intermediates: true });
      }

      const existingLogs = await logFile.text();
      let nextLogs = existingLogs + line;

      // Keep the newest entries when the file reaches 1 MB.
      if (nextLogs.length > MAX_LOG_SIZE) {
        nextLogs = nextLogs.slice(-MAX_LOG_SIZE);

        // Avoid starting in the middle of a JSON log record.
        const firstNewline = nextLogs.indexOf("\n");
        if (firstNewline !== -1) {
          nextLogs = nextLogs.slice(firstNewline + 1);
        }
      }

      await logFile.write(nextLogs);
    } catch (loggingError) {
      // Do not call logError here; that could cause recursion.
      console.error("AppLogger could not save a log:", loggingError);
    }
  });

  await writeQueue;
}

/**
 * Log a caught exception or application error.
 */
export function logError(
  message: string,
  error?: unknown,
  details?: ErrorDetails,
): Promise<void> {
  return writeEntry("ERROR", message, details, error);
}

export function logInfo(
  message: string,
  info?: string,
  details?: ErrorDetails,
): Promise<void> {
  return writeEntry("Information", message, details, info);
}
/**
 * Log unexpected behavior even when no exception was thrown.
 */
export function logUnexpected(
  message: string,
  details?: ErrorDetails,
): Promise<void> {
  return writeEntry("UNEXPECTED", message, details);
}

/**
 * Install a handler for uncaught JavaScript errors.
 * Call once, early in application startup.
 */
export function installGlobalErrorHandler(): void {
  const errorUtils = (
    globalThis as typeof globalThis & {
      ErrorUtils?: {
        getGlobalHandler: () => (error: Error, isFatal?: boolean) => void;
        setGlobalHandler: (
          handler: (error: Error, isFatal?: boolean) => void,
        ) => void;
      };
    }
  ).ErrorUtils;

  if (!errorUtils) {
    console.warn("Global JavaScript error handler is unavailable.");
    return;
  }

  const previousHandler = errorUtils.getGlobalHandler();

  errorUtils.setGlobalHandler((error, isFatal) => {
    // Start logging without delaying the original error handler.
    void logError(
      isFatal ? "Fatal JavaScript error" : "Uncaught JavaScript error",
      error,
      { fatal: Boolean(isFatal) },
    );

    // Preserve React Native's normal error handling.
    previousHandler(error, isFatal);
  });
}

/**
 * Read the log file for debugging or export.
 */
export async function readLogs(): Promise<string> {
  if (!logFile.exists) {
    return "";
  }

  return logFile.text();
}

/**
 * Open Android's share sheet to export the log file.
 */
export async function shareLogs(): Promise<void> {
  if (!logFile.exists) {
    throw new Error("No log file exists yet.");
  }

  const available = await Sharing.isAvailableAsync();

  if (!available) {
    throw new Error("File sharing is not available on this device.");
  }

  await Sharing.shareAsync(logFile.uri, {
    mimeType: "text/plain",
    dialogTitle: "Share application error logs",
  });
}

/**
 * Delete existing logs when requested.
 */
export async function clearLogs(): Promise<void> {
  await writeQueue;

  if (logFile.exists) {
    logFile.delete();
  }
}
