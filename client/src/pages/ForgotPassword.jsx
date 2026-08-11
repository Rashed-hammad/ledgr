import { useState } from "react";
import { Link } from "react-router-dom";
import * as authApi from "../api/auth";
import AuthLayout from "../components/AuthLayout";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await authApi.forgotPassword({ email });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <AuthLayout title="Check your email" subtitle="If an account exists for that email, we've sent a reset link.">
        <p className="text-sm text-stone text-center">
          <Link to="/login" className="text-bangladesh-green font-semibold hover:text-forest">
            Back to log in
          </Link>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Forgot password" subtitle="Enter your email and we'll send you a reset link">
      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <label htmlFor="email" className="block text-sm font-medium text-rich-black mb-1.5">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full mb-6 rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black placeholder:text-stone outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 bg-rich-black text-white rounded-lg py-2.5 text-sm font-semibold transition hover:bg-dark-green disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting && (
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
          )}
          {submitting ? "Sending" : "Send reset link"}
        </button>

        <p className="mt-6 text-sm text-stone text-center">
          Remembered your password?{" "}
          <Link to="/login" className="text-bangladesh-green font-semibold hover:text-forest">
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
