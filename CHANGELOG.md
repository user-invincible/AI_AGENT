# Changelog

## [Unreleased]

### Added
- Project setup with Node.js, Express, LangChain, and Axios.
- Basic server configuration with environment variables.
- Initial agent and tool configuration files.
- Configuration loading module to read agent and tool configurations from JSON files.
- API endpoint `/api/v1/chat` for agent interaction.
- Request body validation for the API endpoint.
- Tool executor service to handle tool execution based on JSON definitions.
- Core agent service to orchestrate the agent workflow.
- Updated .env file with SERPAPI_API_KEY and changed port to 4444.
- Enhanced logging for debugging and monitoring.
- LangChain integration with ReAct agent.
- Development server with auto-restart capability using nodemon.
- Test script for the tool executor.
- Comprehensive development documentation.
- Support for conversation history in agent interactions.
- Improved parameter mapping between LLM output and tool input.
- Enhanced JSON parsing from LLM responses.
- Better error handling with structured error responses.
- Utility functions for parameter name conversion (camelCase/snake_case).

### Changed
- Updated package.json to support ES modules.
- Improved README.md with development and testing instructions.
- Refactored `agentService.js` to correctly use LangChain's `createToolCallingAgent` and `AgentExecutor` for a more robust and scalable agent architecture.
- Updated `toolExecutor.js` to return a JSON string, ensuring compatibility with the new LangChain implementation.
- Enhanced the tool executor with better logging and error handling.
- Refined prompts for better LLM performance.
- Improved conversation history handling.