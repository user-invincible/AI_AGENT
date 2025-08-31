import fs from 'fs';
import path from 'path';

const logFilePath = path.join(process.cwd(), 'app.log');
const stream = fs.createWriteStream(logFilePath, { flags: 'a' });

// Check if debug mode is enabled via environment variable
const DEBUG_MODE = process.env.DEBUG_MODE === 'true' || process.env.DEBUG_MODE === '1';

const log = (level, message, data = '') => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
    const fullLog = `${logMessage} ${data ? JSON.stringify(data, null, 2) : ''}\n`;

    // Only log debug messages if debug mode is enabled
    if (level === 'debug' && !DEBUG_MODE) {
        return;
    }

    // For info level, only log major events (reduce noise)
    if (level === 'info') {
        // Allow major events to be logged
        const majorEvents = [
            'Request received',
            'Starting agent',
            'Agent execution completed',
            'Initializing LLM',
            'Creating LangChain agent',
            'Invoking agent',
            'Processing stream events',
            'Agent invocation completed',
            'Executing tool',
            'Tool execution result',
            'Found'
        ];
        
        const shouldLog = majorEvents.some(event => message.includes(event));
        if (!shouldLog && !DEBUG_MODE) {
            return;
        }
    }

    // Write to console
    if (level === 'error') {
        console.error(logMessage, data);
    } else if (level === 'warn') {
        console.warn(logMessage, data);
    } else {
        console.log(logMessage, data);
    }

    // Write to file
    stream.write(fullLog);
};

export const logger = {
    info: (message, data) => log('info', message, data),
    error: (message, data) => log('error', message, data),
    debug: (message, data) => log('debug', message, data),
    warn: (message, data) => log('warn', message, data),
};