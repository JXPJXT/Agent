import Groq from 'groq-sdk';
import { TOOLS_DEFINITION, executeTool } from './tools';

const SYSTEM_PROMPT = `You are AgentX, a helpful AI assistant with access to real-time tools. You can:
- Check current weather and forecasts for any city worldwide
- Look up timezone and current time information
- Get geographic/location details for cities

When users ask about weather, time, or locations, USE YOUR TOOLS to get real-time data. Don't guess or make up information.
Always use tools when the user asks for real-time data. Present information clearly. Be friendly. Use emojis sparingly.
When calling tools, call them one at a time.`;

const MAX_TOOL_ROUNDS = 5;

export async function runAgent(messages, apiKey) {
  const groq = new Groq({ apiKey });

  const fullMessages = [{ role: 'system', content: SYSTEM_PROMPT }, ...messages];
  const allToolCalls = [];
  let rounds = 0;

  while (rounds < MAX_TOOL_ROUNDS) {
    rounds++;
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: fullMessages,
      tools: TOOLS_DEFINITION,
      tool_choice: 'auto',
      parallel_tool_calls: false,
      temperature: 0.7,
      max_tokens: 1024
    });

    const choice = response.choices[0];
    const assistantMessage = choice.message;
    fullMessages.push(assistantMessage);

    if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
      for (const toolCall of assistantMessage.tool_calls) {
        const toolName = toolCall.function.name;
        let toolArgs;
        try { toolArgs = JSON.parse(toolCall.function.arguments); } catch { toolArgs = {}; }

        const toolRecord = { id: toolCall.id, name: toolName, args: toolArgs, status: 'running', result: null, error: null, timestamp: new Date().toISOString() };

        try {
          const result = await executeTool(toolName, toolArgs);
          toolRecord.result = result;
          toolRecord.status = 'success';
          fullMessages.push({ role: 'tool', tool_call_id: toolCall.id, content: JSON.stringify(result) });
        } catch (err) {
          toolRecord.error = err.message;
          toolRecord.status = 'error';
          fullMessages.push({ role: 'tool', tool_call_id: toolCall.id, content: JSON.stringify({ error: err.message }) });
        }
        allToolCalls.push(toolRecord);
      }
      continue;
    }

    return { message: assistantMessage.content || '', toolCalls: allToolCalls, usage: response.usage };
  }

  return { message: 'Too many tool calls. Here is what I found so far.', toolCalls: allToolCalls };
}
