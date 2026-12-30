import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api";
import { clearAuthToken } from "../auth";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const inputClass =
  "w-full p-2 mb-4 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400";

const ResetPasswordPage = () => {
  const [token] = useState(() => window.location.hash.slice(1));
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  // Take the token out of the address bar and the browser history.
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post("/api/auth/reset-password", { token, password });
      clearAuthToken();
      toast.success("Password changed. Please log in.", { autoClose: 3000 });
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
        <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
          <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">Choose a new password</h2>
          {error && <p className="text-red-600 mb-4" role="alert">{error}</p>}
          {token ? (
            <form onSubmit={handleSubmit}>
              <input
                type="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New password (8 characters or more)"
                aria-label="New password"
                autoComplete="new-password"
                minLength={8}
                className={inputClass}
                disabled={isSubmitting}
                required
              />
              <input
                type="password"
                name="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="New password again"
                aria-label="New password again"
                autoComplete="new-password"
                className={inputClass}
                disabled={isSubmitting}
                required
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition duration-300 disabled:cursor-not-allowed disabled:bg-blue-400"
              >
                {isSubmitting ? "Saving..." : "Save new password"}
              </button>
            </form>
          ) : (
            <p className="text-gray-700">Please open the full link from your email, or ask for a new one.</p>
          )}
          <p className="text-center mt-4">
            <Link to="/forgot-password" className="text-blue-600 hover:underline">
              Send me a new link
            </Link>
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ResetPasswordPage;
