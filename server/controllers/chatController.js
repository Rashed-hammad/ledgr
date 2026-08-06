import Anthropic from "@anthropic-ai/sdk";
import { FINANCE_TOOLS, TOOL_HANDLERS } from "../services/financeTools.js";

const MODEL = "claude-opus-5";
const MAX_TOKENS = 4096;
const MAX_TOOL_ITERATIONS = 5;

const SYSTEM_PROMPT = `You are Ledgr's financial assistant. Answer the user's questions about their spending, income, accounts, and budgets.

Always call the available tools to look up the user's real data before answering anything about their finances — never guess or fabricate numbers. If a tool returns no matching data, say so plainly rather than inventing an answer.

Keep answers concise and in plain language, as if explaining to a friend. Use currency values exactly as returned by the tools.`;

// Constructed lazily so process.env.ANTHROPIC_API_KEY is populated by dotenv
// (imports run before dotenv.config() in index.js) before the SDK reads it.
let client;
function getClient() {
  if (!client) client = new Anthropic();
  return client;
}

function callClaude(anthropic, messages) {
  return anthropic.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    output_config: { effort: "medium" },
    system: SYSTEM_PROMPT,
    tools: FINANCE_TOOLS,
    messages,
  });
}

async function runToolCalls(userId, toolUseBlocks) {
  return Promise.all(
    toolUseBlocks.map(async (block) => {
      const handler = TOOL_HANDLERS[block.name];
      try {
        const result = handler
          ? await handler(userId, block.input)
          : { error: `Unknown tool: ${block.name}` };
        return { type: "tool_result", tool_use_id: block.id, content: JSON.stringify(result) };
      } catch (err) {
        return {
          type: "tool_result",
          tool_use_id: block.id,
          content: `Error: ${err.message}`,
          is_error: true,
        };
      }
    }),
  );
}

export async function sendMessage(req, res) {
  const { message, history } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "message is required" });
  }

  const priorTurns = Array.isArray(history)
    ? history
        .filter(
          (turn) =>
            turn &&
            (turn.role === "user" || turn.role === "assistant") &&
            typeof turn.content === "string",
        )
        .map((turn) => ({ role: turn.role, content: turn.content }))
    : [];

  const messages = [...priorTurns, { role: "user", content: message }];
  const anthropic = getClient();

  let response = await callClaude(anthropic, messages);

  let iterations = 0;
  while (response.stop_reason === "tool_use" && iterations < MAX_TOOL_ITERATIONS) {
    iterations += 1;
    const toolUseBlocks = response.content.filter((block) => block.type === "tool_use");
    const toolResults = await runToolCalls(req.userId, toolUseBlocks);

    messages.push({ role: "assistant", content: response.content });
    messages.push({ role: "user", content: toolResults });

    response = await callClaude(anthropic, messages);
  }

  if (response.stop_reason === "refusal") {
    return res.json({
      reply: "I can't help with that request. Try asking something about your accounts, transactions, or budgets.",
    });
  }

  const reply = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  res.json({ reply: reply || "I wasn't able to come up with an answer — try rephrasing your question." });
}
