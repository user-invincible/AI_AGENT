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
-   Updated all documentation files to reflect the latest changes.

### Fixed

-   Resolved issue with tool calls not being properly captured in API responses by updating event processing logic in `agentService.js`
-   Fixed tool executor return format to return JavaScript objects instead of JSON strings
-   Updated AgentExecutor configuration to properly capture intermediate steps
-   Improved event processing to handle correct LangChain streamEvents v2 event types
-   Added environment variable substitution for HTTP headers in `toolExecutor.js`
-   Implemented smart parameter unwrapping for nested parameter structures from LangChain events
-   Enhanced AgentExecutor configuration with `returnIntermediateSteps: true` and `verbose: false`

### Added

-   New `knowledge_tool` for Voiceflow knowledge base integration
-   Support for environment variables in all HTTP request components (URL, headers, body)
-   Comprehensive error handling and logging throughout the tool execution pipeline