import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerifyEmail = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await api.post("/auth/verify-reset-email", { email });
      setStep(2);
      setMessage("");
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        "Something went wrong. Please try again.";
      setMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const res = await api.post("/auth/reset-password", {
        email,
        newPassword,
        confirmPassword,
      });
      setMessage(res.data?.message || "Password reset successfully");
      setTimeout(() => navigate("/login"), 1500);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Reset failed. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl bg-white p-8 shadow-md">
    <h1 className="text-3xl font-bold text-slate-800">
      {step === 1 ? "Forgot password" : "Reset password"}
    </h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        {step === 1
          ? "Enter your registered email."
          : "Choose a new password for your account."}
      </p>

      <form
        onSubmit={step === 1 ? handleVerifyEmail : handleResetPassword}
        className="mt-6 space-y-4"
      >
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            type="email"
            name="email"
            required
            disabled={step === 2}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-slate-100"
          />
        </div>

        {step === 2 && (
          <>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                New password
              </label>
              <input
                type="password"
                name="newPassword"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                autoComplete="new-password"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Confirm password
              </label>
              <input
                type="password"
                name="confirmPassword"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                autoComplete="new-password"
              />
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-teal-700 py-3 font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
        >
          {loading
            ? "Please wait..."
            : step === 1
              ? "Continue"
              : "Reset password"}
        </button>
      </form>

      {message && (
        <div
          className={`mt-4 rounded-lg px-4 py-3 text-sm ${
            message === "Password reset successfully"
              ? "bg-emerald-50 text-emerald-900"
              : "bg-amber-50 text-amber-900"
          }`}
        >
          {message}
        </div>
      )}

      <p className="mt-8 text-center text-sm text-slate-600">
        <Link to="/login" className="font-medium text-teal-700 hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  );
}

export default ForgotPassword;
