# Changelog

## [1.0.0] - 2025-08-30

### Added

-   Project setup with Node.js, Express, LangChain, and Axios.
-   Basic server configuration with environment variables.
-   Initial agent and tool configuration files.
-   Configuration loading module to read agent and tool configurations from JSON files.
-   API endpoint `/api/v1/chat` for agent interaction.
-   API endpoint `/logs` to view application logs.
-   Request body validation for the API endpoint.
-   Tool executor service to handle tool execution based on JSON definitions.
-   Core agent service to orchestrate the agent workflow.
-   A dedicated logging utility (`logger.js`) to provide better debugging and tracing.
-   Development server with auto-restart capability using nodemon.
-   Comprehensive development documentation.
-   Support for conversation history in agent interactions.
-   `.gitignore` file to exclude unnecessary files from version control.

### Changed

-   Refactored `agentService.js` to correctly use LangChain's `createToolCallingAgent` and `AgentExecutor`.
-   Updated `toolExecutor.js` to correctly handle placeholder substitution and to be compatible with the new LangChain implementation.
-   Updated `server.js` to integrate the new logging system.
-   Simplified the toolset in `config/tools/research_agent_tools.json` to focus on core functionality.
-   Corrected the `property_by_city_and_type` tool definition to correctly map the `city` parameter.
-   Removed unnecessary `console.log` statements to clean up the application's logs.

### Fixed

-   Resolved issue with tool calls not being properly captured in API responses by updating event processing logic in `agentService.js` to handle correct LangChain streamEvents v2 event types
-   Fixed tool executor return format to return JavaScript objects instead of JSON strings for better LangChain integration
-   Updated AgentExecutor configuration to properly capture intermediate steps and improve performance
-   Implemented smart parameter unwrapping logic to handle nested parameter structures from LangChain events
-   Added environment variable substitution support for HTTP headers in `toolExecutor.js`
-   Enhanced error handling and logging for better debugging and troubleshooting
-   Updated all documentation files to reflect the latest changes.