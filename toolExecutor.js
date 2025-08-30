// toolExecutor.js

import axios from 'axios';

/**
 * Converts camelCase to snake_case
 * @param {string} str - The string to convert
 * @returns {string} The converted string
 */
const camelToSnake = (str) => {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
};

/**
 * Executes a tool based on its JSON definition
 * @param {Object} toolDefinition - The tool definition object
 * @param {Object} input - The input object containing query and other parameters
 * @returns {Promise<Object>} The result of the tool execution
 */
export const executeTool = async (toolDefinition, input) => {
  try {
    const toolJson = toolDefinition.toolJson;
    let url = toolJson.url;
    const method = toolJson.method || 'GET';
    const headers = toolJson.headers || {};
    const body = toolJson.body;

    // Log the tool execution
    console.log(`Executing tool '${toolDefinition.name}' with input:`, input);
    console.log('Tool JSON:', toolJson);

    // Substitute placeholders in the URL
    if (url) {
      // Replace input placeholders (try both camelCase and snake_case)
      url = url.replace(/\$\{input\.(\w+)\}/g, (match, p1) => {
        const snakeCaseKey = camelToSnake(p1);
        console.log(`Replacing \${input.${p1}} with:`, input[p1] || input[snakeCaseKey]);
        return input[p1] !== undefined ? input[p1] : 
               input[snakeCaseKey] !== undefined ? input[snakeCaseKey] : 
               match;
      });
      
      // Replace environment variable placeholders
      url = url.replace(/\$\{env\.(\w+)\}/g, (match, p1) => {
        console.log(`Replacing \${env.${p1}} with:`, process.env[p1]);
        return process.env[p1] || match;
      });
    }

    // Substitute placeholders in the body
    let processedBody = body;
    if (body && typeof body === 'object') {
      let bodyString = JSON.stringify(body);
      
      // Replace input placeholders (try both camelCase and snake_case)
      bodyString = bodyString.replace(/\$\{input\.(\w+)\}/g, (match, p1) => {
        const snakeCaseKey = camelToSnake(p1);
        console.log(`Replacing \${input.${p1}} in body with:`, input[p1] || input[snakeCaseKey]);
        return input[p1] !== undefined ? input[p1] : 
               input[snakeCaseKey] !== undefined ? input[snakeCaseKey] : 
               match;
      });
      
      // Replace environment variable placeholders
      bodyString = bodyString.replace(/\$\{env\.(\w+)\}/g, (match, p1) => {
        console.log(`Replacing \${env.${p1}} in body with:`, process.env[p1]);
        return process.env[p1] || match;
      });
      
      processedBody = JSON.parse(bodyString);
    }

    // Log the final URL and body
    console.log('Final URL:', url);
    console.log('Final body:', processedBody);

    // Make the HTTP request
    const response = await axios({
      method,
      url,
      headers,
      data: processedBody
    });

    console.log(`Tool '${toolDefinition.name}' execution completed. Response:`, response.data);

    return JSON.stringify({
      tool_name: toolDefinition.name,
      result: response.data
    });
  } catch (error) {
    console.error('Error executing tool:', error);
    // Return a structured error response instead of throwing
    return JSON.stringify({
      tool_name: toolDefinition.name,
      error: `Failed to execute tool: ${error.message}`
    });
  }
};