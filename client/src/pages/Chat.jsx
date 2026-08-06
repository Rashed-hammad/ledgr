import { useEffect, useRef, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import AppShell from "../components/AppShell";
import * as chatApi from "../api/chat";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleSend(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const history = messages;
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const { reply } = await chatApi.sendMessage({ message: text, history });
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="flex h-[75vh] flex-col">
        <div className="mb-4">
          <h1 className="text-2xl font-bold tracking-tight text-rich-black">Ask Ledgr</h1>
          <p className="mt-1 text-sm text-stone">
            Ask about your spending, budgets, or accounts — grounded in your real data.
          </p>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto rounded-2xl border border-pistachio/50 bg-white p-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-stone">
              <Sparkles className="mb-2 h-6 w-6" strokeWidth={1.8} />
              <p className="text-sm">
                Try "How much did I spend on dining out?" or "What's my Cash balance?"
              </p>
            </div>
          ) : (
            messages.map((message, i) => (
              <div
                key={i}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                    message.role === "user"
                      ? "bg-caribbean-green text-rich-black"
                      : "border border-pistachio/50 bg-anti-flash-white text-rich-black"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-pistachio/50 bg-anti-flash-white px-4 py-2.5 text-sm text-stone">
                Thinking…
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSend} className="mt-3 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about your finances…"
            disabled={loading}
            className="flex-1 rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black placeholder:text-stone outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-caribbean-green px-4 py-2.5 text-sm font-semibold text-rich-black transition hover:bg-mountain-meadow disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" strokeWidth={2} />
            Send
          </button>
        </form>
      </div>
    </AppShell>
  );
}
