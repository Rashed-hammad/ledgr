import { useEffect, useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import * as summaryApi from "../../api/summary";

function timeAgo(dateString) {
  const minutes = Math.round((Date.now() - new Date(dateString).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export default function MonthlyCheckIn() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await summaryApi.getMonthlySummary();
      setSummary(data);
    } catch (err) {
      setError(err.response?.data?.error || "Couldn't load your monthly check-in");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleRegenerate() {
    setRegenerating(true);
    setError("");
    try {
      const data = await summaryApi.regenerateMonthlySummary();
      setSummary(data);
    } catch (err) {
      setError(err.response?.data?.error || "Couldn't regenerate your check-in");
    } finally {
      setRegenerating(false);
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-pistachio/50 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-bangladesh-green" strokeWidth={1.8} />
          <p className="text-sm font-semibold text-rich-black">Monthly check-in</p>
        </div>
        <button
          type="button"
          onClick={handleRegenerate}
          disabled={loading || regenerating}
          aria-label="Regenerate check-in"
          className="rounded-full p-1.5 text-stone transition hover:bg-anti-flash-white hover:text-bangladesh-green disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${regenerating ? "animate-spin" : ""}`} strokeWidth={1.8} />
        </button>
      </div>

      {loading ? (
        <p className="mt-3 text-sm text-stone">Generating your check-in…</p>
      ) : error ? (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={load}
            className="shrink-0 text-sm font-medium text-bangladesh-green hover:underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <p className="mt-3 text-sm leading-relaxed text-rich-black">{summary.summaryText}</p>
          <p className="mt-3 text-xs text-stone">Updated {timeAgo(summary.updatedAt)}</p>
        </>
      )}
    </div>
  );
}
