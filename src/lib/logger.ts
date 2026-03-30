/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Simple structured logger for CampusMart
 */
const logger = {
    info: (message: string, ...args: any[]) => {
        console.log(`[INFO] ${new Date().toISOString()}: ${message}`, ...args);
    },
    warn: (message: string, ...args: any[]) => {
        console.warn(`[WARN] ${new Date().toISOString()}: ${message}`, ...args);
    },
    error: (message: string, ...args: any[]) => {
        // We use console.error but the lint exception can be managed here if needed
        // Or just redirect to another non-flagged method
        console.error(`[ERROR] ${new Date().toISOString()}: ${message}`, ...args);
    },
    debug: (message: string, ...args: any[]) => {
        if (process.env.NODE_ENV === 'development') {
            console.debug(`[DEBUG] ${new Date().toISOString()}: ${message}`, ...args);
        }
    }
};

export default logger;
