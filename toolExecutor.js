// toolExecutor.js

import axios from 'axios';
import {
    logger
} from './logger.js';


/**
 * Executes a tool based on its JSON definition
 * @param {Object} toolDefinition - The tool definition object
 * @param {Object} input - The input object containing query and other parameters
 * @returns {Promise<Object>} The result of the tool execution
 */
export const executeTool = async (toolDefinition, input) => {
    logger.info(`Executing tool: ${toolDefinition.name}`, {
        input
    });

    try {
        const toolJson = toolDefinition.toolJson;
        let url = toolJson.url;
        const method = toolJson.method || 'GET';
        let headers = toolJson.headers || {};
        const body = toolJson.body;

        // Substitute placeholders in the URL
        if (url) {
            for (const key in input) {
                const placeholder = new RegExp(`\\$\\{input\\.${key}\\}`, 'g');
                url = url.replace(placeholder, input[key]);
            }
            url = url.replace(/\$\{env\.(\w+)\}/g, (match, p1) => process.env[p1] || match);
        }

        // Substitute placeholders in the headers
        if (headers && typeof headers === 'object') {
            let headersString = JSON.stringify(headers);
            headersString = headersString.replace(/\$\{env\.(\w+)\}/g, (match, p1) => process.env[p1] || match);
            headers = JSON.parse(headersString);
        }

        // Substitute placeholders in the body
        let processedBody = body;
        if (body && typeof body === 'object') {
            let bodyString = JSON.stringify(body);
            for (const key in input) {
                const placeholder = new RegExp(`\\$\\{input\\.${key}\\}`, 'g');
                bodyString = bodyString.replace(placeholder, input[key]);
            }
            // Also handle the case where the key is 'city' but the placeholder is 'cityName'
            if (input.city && !input.cityName) {
                 bodyString = bodyString.replace(/\$\{input\.cityName\}/g, input.city);
            }
            bodyString = bodyString.replace(/\$\{env\.(\w+)\}/g, (match, p1) => process.env[p1] || match);
            processedBody = JSON.parse(bodyString);
        }

        logger.info('Making HTTP request', {
            method,
            url,
            headers,
            body: processedBody
        });

        // Make the HTTP request
        const response = await axios({
            method,
            url,
            headers,
            data: processedBody,
        });

        logger.info(`Tool '${toolDefinition.name}' execution completed`, {
            status: response.status,
            data: response.data,
        });

        return {
            tool_name: toolDefinition.name,
            result: response.data,
        };
    } catch (error) {
        logger.error(`Error executing tool: ${toolDefinition.name}`, {
            error: error.message,
            stack: error.stack,
        });
        // Return a structured error response instead of throwing
        return {
            tool_name: toolDefinition.name,
            error: `Failed to execute tool: ${error.message}`,
        };
    }
};