import fs from 'fs';
import path from 'path';

const logFilePath = path.join(process.cwd(), 'app.log');
const stream = fs.createWriteStream(logFilePath, { flags: 'a' });

const log = (level, message, data = '') => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
    const fullLog = `${logMessage} ${data ? JSON.stringify(data, null, 2) : ''}\n`;

    // Write to console
    if (level === 'error') {
        console.error(logMessage, data);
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
};