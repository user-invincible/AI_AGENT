# Project AgentCraft - Development Documentation

## Overview
This document provides a comprehensive record of all changes made to the AgentCraft project during development. It covers both documented and undocumented modifications to ensure complete transparency and understanding of the project's evolution.

## Changes Made

### 1. Project Setup and Initial Configuration

#### 1.1. Package.json Updates
- Added `type: "module"` to enable ES module support
- Installed core dependencies:
  - `express`: Web framework for Node.js
  - `langchain`: Framework for building applications with LLMs
  - `@langchain/google-genai`: Google Generative AI integration for LangChain
  - `axios`: HTTP client for making API requests
  - `dotenv`: Environment variable management
  - `zod`: TypeScript-first schema declaration and validation library
  - `zod-to-json-schema`: Convert Zod schemas to JSON Schema
- Installed development dependencies:
  - `nodemon`: Utility for automatically restarting the server during development

#### 1.2. Environment Configuration
- Created `.env` file with configuration variables:
  - `PORT=4444`: Server port
  - `GEMINI_API_KEY=your_gemini_api_key_here`: Google Gemini API key
  - `SERPAPI_API_KEY=your_serpapi_key_here`: SerpAPI key for Google search

#### 1.3. Directory Structure
- Created `config/` directory for agent configurations
- Created `config/tools/` directory for tool configurations

### 2. Core Application Files

#### 2.1. server.js
- Implemented Express.js server with basic routing
- Added middleware for JSON parsing
- Created `/api/v1/chat` POST endpoint for agent interactions
- Added request validation for required fields (`agent_name`, `query`)
- Integrated with `agentService.js` for processing requests
- Added detailed logging for request handling
- Implemented error handling for the API endpoint

#### 2.2. configLoader.js
- Created service to load agent configurations from `/config/agents.json`
- Created service to load tool configurations from `/config/tools/<agent_name>_tools.json`
- Added error handling for missing configuration files

#### 2.3. toolExecutor.js
- Implemented generic tool execution logic
- Added support for HTTP GET and POST requests
- Implemented placeholder substitution for:
  - Input parameters: `${input.parameter_name}`
  - Environment variables: `${env.VARIABLE_NAME}`
- Added detailed logging for tool execution process
- Implemented error handling that returns structured error responses instead of throwing exceptions
- Added camelCase to snake_case conversion utility for parameter mapping
- Enhanced placeholder substitution to handle both camelCase and snake_case parameter names

#### 2.4. agentService.js
- Refactored to use LangChain for agent workflow orchestration.
- Integrated with `createToolCallingAgent` and `AgentExecutor` from LangChain.
- Dynamically creates `DynamicStructuredTool` instances from tool configurations.
- Constructs a `ChatPromptTemplate` for the agent.
- Invokes the `agentExecutor` to process user queries and handle tool calls.
- Simplified error handling, as LangChain's `AgentExecutor` manages the tool-calling loop.

### 3. Configuration Files

#### 3.1. config/agents.json
- Defined `research_agent` with:
  - `prompt_template`: Instructions for the agent's behavior
  - `model`: Specifies `gemini-1.5-flash` as the LLM

#### 3.2. config/tools/research_agent_tools.json
- Defined multiple tools for the research agent:
  - `google_search`: Tool for performing Google searches via SerpAPI
  - `property_by_city_and_type`: Tool for finding properties in specific cities
  - `get_weather`: Tool for getting weather information for a city
  - `university_living_global_search`: Global search tool for universities and cities
  - `book_property`: Tool for booking properties
  - `property_by_country`: Tool for finding properties in specific countries
  - `details_of_specific_property`: Tool for getting detailed property information

### 4. Documentation and Project Management Files

#### 4.1. README.md
- Added setup instructions
- Documented usage examples
- Added information about API endpoint
- Included testing instructions with curl
- Updated with development server information (nodemon)

#### 4.2. CHANGELOG.md
- Maintained a record of all additions and changes
- Documented project setup
- Recorded configuration module implementation
- Tracked API endpoint creation
- Documented tool executor service
- Recorded core agent service implementation
- Tracked LangChain integration attempts
- Documented development server with auto-restart capability
- Recorded improvements to error handling and logging

#### 4.3. PROGRESS.md
- Maintained a checklist of completed tasks
- Tracked progress from project setup through final implementation

#### 4.4. PROJECT_LEARNINGS.md
- Documented issues encountered during development
- Recorded solutions to problems
- Tracked learning about LangChain integration challenges
- Documented parameter mapping issues and solutions

#### 4.5. PLAN.md
- Maintained a detailed plan of tasks to be completed
- Updated as tasks were completed
- Documented the evolution of the project requirements

### 5. Undocumented/Non-Documented Changes

#### 5.1. LangChain Integration
- Successfully refactored the `agentService.js` to use LangChain's `createToolCallingAgent` and `AgentExecutor`.
- Resolved previous import issues by using the correct versions of LangChain packages.
- The application now fully leverages LangChain for its core agent logic.

#### 5.2. Tool Parameter Mapping
- Discovered mismatches between LLM-generated parameter names and tool expectations
- Implemented automatic parameter mapping with:
  - Special case handling for specific tools (`property_by_city_and_type`, `university_living_global_search`)
  - General case handling with camelCase/snake_case conversion
- Added utility functions for parameter name conversion

#### 5.3. JSON Response Parsing
- Implemented robust JSON parsing from LLM responses
- Added handling for markdown code blocks in LLM responses
- Added error handling for malformed JSON

#### 5.4. Conversation History Handling
- Added support for maintaining conversation history
- Implemented inclusion of previous conversation in LLM prompts
- Added proper formatting for conversation history in prompts

#### 5.5. Prompt Engineering
- Developed custom prompts for different stages of agent execution:
  - Initial prompt with tool descriptions
  - Tool execution error handling prompts
  - Final response generation prompts with tool results
- Refined prompts to improve LLM performance

#### 5.6. Error Handling Improvements
- Enhanced error handling throughout the application
- Implemented structured error responses instead of throwing exceptions
- Added graceful degradation when tools fail
- Improved logging for error conditions

#### 5.7. Development Workflow Enhancements
- Added nodemon for auto-restarting the server during development
- Created npm scripts for development and production server startup
- Improved console logging for debugging

### 6. Issues Resolved

#### 6.1. ES Module Support
- Resolved issues with ES module imports in Node.js
- Updated package.json to include "type": "module"

#### 6.2. LangChain Compatibility
- Resolved LangChain compatibility issues by updating the implementation to use `createToolCallingAgent`.

#### 6.3. Tool Parameter Mapping
- Fixed mismatches between LLM output and tool input parameter names
- Implemented automatic parameter mapping with special case handling

#### 6.4. JSON Parsing
- Resolved issues with parsing JSON responses from LLM
- Added handling for markdown code blocks in responses

#### 6.5. Conversation History
- Implemented proper handling of conversation history
- Added conversation history to LLM prompts

### 7. Current State

The project is currently in a functional state with:
- A working Express.js server
- Successful and correct integration with LangChain and Google Gemini API.
- A robust tool execution framework managed by LangChain.
- Full support for conversation history within the LangChain agent.
- Proper error handling.
- A development server with auto-restart capability.

The LangChain integration is now complete and functional, resolving the previous limitations.