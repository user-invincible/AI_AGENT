# Project AgentCraft - Development Documentation

## Overview

This document provides a comprehensive record of all changes made to the AgentCraft project during development. It covers both documented and undocumented modifications to ensure complete transparency and understanding of the project's evolution.

## Changes Made

### 1. Project Setup and Initial Configuration

#### 1.1. Package.json Updates

-   Added `type: "module"` to enable ES module support.
-   Installed core dependencies:
    -   `express`: Web framework for Node.js.
    -   `langchain`: Framework for building applications with LLMs.
    -   `@langchain/google-genai`: Google Generative AI integration for LangChain.
    -   `axios`: HTTP client for making API requests.
    -   `dotenv`: Environment variable management.
    -   `zod`: TypeScript-first schema declaration and validation library.
    -   `zod-to-json-schema`: Convert Zod schemas to JSON Schema.
-   Installed development dependencies:
    -   `nodemon`: Utility for automatically restarting the server during development.

#### 1.2. Environment Configuration

-   Created a `.env` file with configuration variables:
    -   `PORT=4444`: Server port.
    -   `GEMINI_API_KEY=your_gemini_api_key_here`: Google Gemini API key (can be comma-separated for multiple keys).
    -   `SERPAPI_API_KEY=your_serpapi_key_here`: SerpAPI key for Google search.
    -   `DEBUG_MODE=false`: Enable/disable debug logging.

#### 1.3. Directory Structure

-   Created a `config/` directory for agent and tool configurations.
-   Created a `config/tools/` directory for tool-specific configurations.
-   Added a `logger.js` file for the logging utility.

### 2. Core Application Files

#### 2.1. server.js

-   Implemented an Express.js server with basic routing.
-   Added middleware for JSON parsing.
-   Created a `POST /api/v1/chat` endpoint for agent interactions.
-   Added a `GET /logs` endpoint to view application logs.
-   Integrated with `agentService.js` for processing requests.
-   Integrated the new logging system for better debugging and tracing.
-   Implemented robust error handling for the API endpoints.

#### 2.2. configLoader.js

-   Created a service to load agent configurations from `/config/agents.json`.
-   Created a service to load tool configurations from `/config/tools/<agent_name>_tools.json`.
-   Added error handling for missing configuration files.

#### 2.3. toolExecutor.js

-   Implemented generic tool execution logic.
-   Added support for HTTP GET and POST requests.
-   Implemented placeholder substitution for both URL and body parameters.
-   Integrated the new logging system to provide detailed information about the tool execution process.
-   Implemented error handling that returns structured error responses.

#### 2.4. agentService.js

-   Refactored to use LangChain for agent workflow orchestration.
-   Integrated with `createToolCallingAgent` and `AgentExecutor` from LangChain.
-   Dynamically creates `DynamicStructuredTool` instances from tool configurations.
-   Constructs a `ChatPromptTemplate` for the agent.
-   Uses `streamEvents` to invoke the `agentExecutor` and correctly capture all tool calls and the final response.
-   Simplified error handling, as LangChain's `AgentExecutor` manages the tool-calling loop.

### 3. Configuration Files

#### 3.1. config/agents.json

-   Defined the `research_agent` with a detailed prompt template and model specification.

#### 3.2. config/tools/research_agent_tools.json

-   Simplified the toolset to focus on core functionality, retaining `google_search` and `property_by_city_and_type`.
-   Corrected the `property_by_city_and_type` tool definition to ensure proper mapping of input parameters.

### 4. Recent Fixes and Improvements

#### 4.1. Tool Call Event Processing Enhancement

-   **Event Type Handling**: Updated `agentService.js` to properly handle LangChain streamEvents v2 event types (`on_tool_start` and `on_chat_model_stream`) instead of the incorrect `on_tool_call` events.
-   **AgentExecutor Configuration**: Added `returnIntermediateSteps: true` and set `verbose: false` for optimal performance and tool call capture.
-   **Parameter Unwrapping**: Implemented smart parameter extraction logic to handle nested parameter structures where parameters were double-wrapped by LangChain's event reporting system.
-   **Robust Error Handling**: Enhanced error handling with comprehensive logging for debugging tool execution issues.

#### 4.2. Environment Variable Substitution

-   **Header Environment Variables**: Updated `toolExecutor.js` to properly substitute environment variables in HTTP headers (e.g., `${env.VF_API_KEY}` in Authorization headers).
-   **Comprehensive Placeholder Substitution**: Extended placeholder substitution logic to cover all contexts: URL parameters, request body parameters, and HTTP headers.

#### 4.3. Tool Return Format Standardization

-   **Return Format Consistency**: Modified `toolExecutor.js` to return JavaScript objects instead of JSON strings for better integration with LangChain's tool calling mechanism.

### 5. Issues Resolved

-   **LangChain Integration**: Successfully refactored the `agentService.js` to use LangChain's `createToolCallingAgent` and `AgentExecutor`, resolving previous compatibility issues.
-   **Tool Parameter Mapping**: Corrected the placeholder substitution logic in `toolExecutor.js` to properly handle all tool input parameters.
-   **API Response**: Fixed an issue where tool calls were not being included in the final API response by correctly using the `streamEvents` method.
-   **Logging**: Implemented a new logging system to provide better debugging and tracing capabilities, and added a `/logs` endpoint to view the logs.
-   **Environment Variable Handling**: Resolved issues with environment variable substitution in HTTP headers for proper tool authentication.
-   **Parameter Formatting**: Fixed double-wrapped parameter structures to ensure clean, properly formatted API responses.

### 6. Current State

The project is currently in a fully functional state with:

-   A working Express.js server.
-   Successful and correct integration with LangChain and the Google Gemini API.
-   A robust tool execution framework managed by LangChain.
-   Full support for conversation history within the LangChain agent.
-   Proper error handling and a comprehensive logging system.
-   A development server with auto-restart capability.
-   Complete environment variable support across all HTTP request contexts (URL, body, headers).
-   Proper tool call capture and formatting in API responses.

The LangChain integration is now complete and fully functional with all recent improvements and fixes implemented.
### 4. Issues Resolved

-   **LangChain Integration**: Successfully refactored the `agentService.js` to use LangChain's `createToolCallingAgent` and `AgentExecutor`, resolving previous compatibility issues.
-   **Tool Parameter Mapping**: Corrected the placeholder substitution logic in `toolExecutor.js` to properly handle all tool input parameters.
-   **API Response**: Fixed an issue where tool calls were not being included in the final API response by correctly using the `streamEvents` method.
-   **Logging**: Implemented a new logging system to provide better debugging and tracing capabilities, and added a `/logs` endpoint to view the logs.

### 5. Current State

The project is currently in a functional state with:

-   A working Express.js server.
-   Successful and correct integration with LangChain and the Google Gemini API.
-   A robust tool execution framework managed by LangChain.
-   Full support for conversation history within the LangChain agent.
-   Proper error handling and a comprehensive logging system.
-   A development server with auto-restart capability.

The LangChain integration is now complete and functional, resolving all previous limitations.

### 7. Recent Improvements

#### 7.1. Multiple API Key Support
- **Rate Limiting Solution**: Added support for multiple comma-separated API keys in the `GEMINI_API_KEY` environment variable
- **Random Key Selection**: The system now randomly selects an API key for each request to prevent rate limiting
- **API Key Logging**: Added logging to show which API key number is being used for debugging purposes

#### 7.2. Improved Logging System
- **Configurable Debug Mode**: Added `DEBUG_MODE` environment variable to enable/disable detailed logging
- **Reduced Log Noise**: Only essential logs are shown by default (errors, warnings, and major events)
- **Enhanced Log Levels**: Added support for warning level logging and improved log filtering

#### 7.3. Performance Optimizations
- **Reduced Verbose Logging**: Removed unnecessary debug logs from tool execution and agent processing
- **Optimized Log Output**: Streamlined log messages to show only essential information