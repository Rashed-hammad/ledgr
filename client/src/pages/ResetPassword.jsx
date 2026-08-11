import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as authApi from "../api/auth";
import AuthLayout from "../components/AuthLayout";

export default function ResetPassword() {
  const { token } = useParams();
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    setSubmitting(true);
    try {
      const data = await authApi.resetPassword({ token, password });
      setSession(data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Reset password" subtitle="Choose a new password for your account">
      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            <p>{error}</p>
            <p className="mt-1">
              <Link to="/forgot-password" className="font-semibold hover:underline">
                Request a new reset link
              </Link>
            </p>
          </div>
        )}

        <label htmlFor="password" className="block text-sm font-medium text-rich-black mb-1.5">
          New password
        </label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full mb-4 rounded-lg border border-pistachio/70 bg-white px-3.5 py-2.5 text-sm text-rich-black placeholder:text-stone outline-none transition focus:border-caribbean-green focus:ring-4 focus:ring-caribbean-green/15"
        />

        <label htmlFor="confirmPassword" className="block text-sm font-medium text-rich-black mb-1.5">
          Confirm password
        </label>
        <input
          id="confirmPassword"
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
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
          {submitting ? "Resetting" : "Reset password"}
        </button>
      </form>
    </AuthLayout>
  );
}
