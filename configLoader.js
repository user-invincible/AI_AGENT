// configLoader.js

import fs from 'fs';
import path from 'path';

const CONFIG_DIR = path.join(process.cwd(), 'config');
const TOOLS_DIR = path.join(CONFIG_DIR, 'tools');

/**
 * Loads the agent configuration from agents.json
 * @returns {Object} The agent configuration object
 */
export const loadAgentConfig = () => {
  const configPath = path.join(CONFIG_DIR, 'agents.json');
  if (!fs.existsSync(configPath)) {
    throw new Error(`Agent configuration file not found at ${configPath}`);
  }
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  return config;
};

/**
 * Loads the tools configuration for a specific agent
 * @param {string} agentName - The name of the agent
 * @returns {Array} An array of tool definition objects
 */
export const loadAgentToolsConfig = (agentName) => {
  const toolsPath = path.join(TOOLS_DIR, `${agentName}_tools.json`);
  if (!fs.existsSync(toolsPath)) {
    throw new Error(`Tools configuration file not found for agent ${agentName} at ${toolsPath}`);
  }
  const tools = JSON.parse(fs.readFileSync(toolsPath, 'utf8'));
  return tools;
};