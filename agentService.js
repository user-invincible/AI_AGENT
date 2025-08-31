// agentService.js

import {
    loadAgentConfig,
    loadAgentToolsConfig
} from './configLoader.js';
import {
    executeTool
} from './toolExecutor.js';
import {
    logger
} from './logger.js';
import {
    ChatGoogleGenerativeAI
} from "@langchain/google-genai";
import {
    ChatPromptTemplate
} from "@langchain/core/prompts";
import {
    AgentExecutor,
    createToolCallingAgent
} from "langchain/agents";
import {
    DynamicStructuredTool
} from "@langchain/core/tools";
import {
    z
} from "zod";

export const runAgent = async (agentName, query, previousConversation) => {
    if (!previousConversation) {
        previousConversation = [];
    }

    logger.info(`Starting agent: ${agentName}`, {
        query
    });

    try {
        // 1. Load agent and tools configuration
        logger.info('Loading agent and tools configuration...');
        const agentConfig = loadAgentConfig();
        const agentData = agentConfig[agentName];
        if (!agentData) {
            throw new Error(`Agent '${agentName}' not found`);
        }
        const toolsConfig = loadAgentToolsConfig(agentName);
        logger.info('Configuration loaded successfully.');

        // 2. Initialize the LLM with random API key selection
        logger.info('Initializing LLM...');
        // Split API keys by comma and trim whitespace
        const apiKeys = process.env.GEMINI_API_KEY.split(',').map(key => key.trim()).filter(key => key.length > 0);
        if (apiKeys.length === 0) {
            throw new Error('No valid Gemini API keys found in GEMINI_API_KEY environment variable');
        }
        // Select random API key
        const randomIndex = Math.floor(Math.random() * apiKeys.length);
        const selectedApiKey = apiKeys[randomIndex];
        const llm = new ChatGoogleGenerativeAI({
            apiKey: selectedApiKey,
            model: agentData.model,
        });
        logger.info('LLM initialized successfully.');


        // 3. Create DynamicStructuredTool instances from tool configurations
        const tools = toolsConfig.map((config) => {
            const schema = z.object(
                Object.entries(config.toolJson.parameters.properties).reduce((acc, [key, val]) => {
                    acc[key] = z.string().describe(val.description);
                    return acc;
                }, {})
            );

            return new DynamicStructuredTool({
                name: config.name,
                description: config.description,
                schema,
                func: async (toolInput) => {
                    logger.info(`Executing tool: ${config.name}`, {
                        toolInput
                    });
                    try {
                        const toolDefinition = toolsConfig.find(t => t.name === config.name);
                        const result = await executeTool(toolDefinition, toolInput);
                        logger.info(`Tool execution result for ${config.name}`, {
                            result
                        });
                        return result;
                    } catch (error) {
                        logger.error(`Error executing tool: ${config.name}`, {
                            error: error.message,
                            stack: error.stack
                        });
                        throw error;
                    }
                },
            });
        });

        // 4. Construct the prompt template
        const agentPrompt = ChatPromptTemplate.fromMessages([
            ['system', agentData.prompt_template],
            ['placeholder', '{chat_history}'],
            ['human', '{input}'],
            ['placeholder', '{agent_scratchpad}'],
        ]);

        // 5. Create the agent and agent executor
        logger.info('Creating LangChain agent and executor...');
        const agent = await createToolCallingAgent({
            llm,
            tools,
            prompt: agentPrompt,
        });

        const agentExecutor = new AgentExecutor({
            agent,
            tools,
            verbose: false, // Set to false to avoid excessive logging
            returnIntermediateSteps: true,
        });
        logger.info('Agent and executor created successfully.');


        // 6. Invoke the agent using streamEvents to capture all events
        logger.info('Invoking agent...');
        const eventStream = await agentExecutor.streamEvents({
            input: query,
            chat_history: previousConversation,
        }, {
            version: 'v2'
        });

        const tool_calls = [];
        let final_response = '';

        // Process stream events
        logger.info('Processing stream events...');
        
        for await (const event of eventStream) {
            const eventName = event.event;
            // logger.debug(`Event: ${eventName}`, { event }); // Removed verbose logging
            
            // Based on LangChain documentation, we need to check for different event types
            if (eventName === "on_tool_start") {
                // Capture tool start events which contain tool name and input
                // Handle nested parameter structure where parameters might be wrapped in an 'input' object
                let parameters = event.data.input;
                
                // Check if parameters is an object with an 'input' property containing a JSON string
                if (parameters && typeof parameters === 'object' && parameters.input && typeof parameters.input === 'string') {
                    try {
                        parameters = JSON.parse(parameters.input);
                    } catch (parseError) {
                        // If parsing fails, try the original object
                        // logger.debug('Failed to parse nested input parameters, using original', { parameters }); // Removed verbose logging
                    }
                }
                // Handle stringified parameters
                else if (typeof parameters === 'string') {
                    try {
                        parameters = JSON.parse(parameters);
                    } catch (parseError) {
                        // If parsing fails, keep the original string
                        // logger.debug('Failed to parse parameters as JSON, keeping as string', { parameters }); // Removed verbose logging
                    }
                }
                
                tool_calls.push({
                    tool_name: event.name,
                    parameters: parameters,
                });
            } else if (eventName === "on_tool_end") {
                // Tool end events might contain results, but we primarily want the start events
                // logger.debug('Tool end event received', { event }); // Removed verbose logging
            } else if (eventName === "on_chain_end") {
                if (event.name === 'AgentExecutor') {
                    final_response = event.data.output;
                }
            } else if (eventName === "on_chat_model_stream") {
                // Some tool calls might be embedded in chat model stream events
                // Check if the chunk contains tool calls
                const chunk = event.data.chunk;
                if (chunk && chunk.tool_calls && Array.isArray(chunk.tool_calls)) {
                    chunk.tool_calls.forEach(toolCall => {
                        // Parse the args if it's a JSON string
                        let parameters = toolCall.args;
                        
                        // Check if parameters is an object with an 'input' property containing a JSON string
                        if (parameters && typeof parameters === 'object' && parameters.input && typeof parameters.input === 'string') {
                            try {
                                parameters = JSON.parse(parameters.input);
                            } catch (parseError) {
                                // If parsing fails, try the original object
                                // logger.debug('Failed to parse nested input parameters in tool call, using original', { parameters }); // Removed verbose logging
                            }
                        }
                        // Handle stringified parameters
                        else if (typeof parameters === 'string') {
                            try {
                                parameters = JSON.parse(parameters);
                            } catch (parseError) {
                                // If parsing fails, keep the original string
                                // logger.debug('Failed to parse tool call args as JSON, keeping as string', { parameters }); // Removed verbose logging
                            }
                        }
                        
                        tool_calls.push({
                            tool_name: toolCall.name,
                            parameters: parameters,
                        });
                    });
                }
            }
        }
        logger.info('Agent invocation completed.', { tool_calls_count: tool_calls.length });


        const finalResponse = {
            final_response,
            total_tools_called: tool_calls.length,
            tool_calls,
        };

        logger.info(`Agent '${agentName}' execution completed`, {
            finalResponse
        });
        return finalResponse;

    } catch (error) {
        logger.error('Error running agent', {
            error: error.message,
            stack: error.stack
        });
        return {
            final_response: `An error occurred while running the agent: ${error.message}`,
            total_tools_called: 0,
            tool_calls: []
        };
    }
};