import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import API from "../api/axios";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async () => {
  try {
    setLoading(true);

    await API.post("/auth/register", { email, password });

    toast.success("OTP sent! Check your email 📩");

    navigate("/verify", { state: { email } });

  } catch (err) {
    // ✅ CLEAN ERROR HANDLING
    const message = err.response?.data?.detail || "Registration failed";

    if (message === "Email already registered") {
      toast.error("Email already registered. Please login.");
    } else {
      toast.error(message);
    }

  } finally {
    setLoading(false);
  }
};

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-slate-900 to-black">

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="backdrop-blur-xl bg-white/10 border border-white/20 p-8 rounded-2xl shadow-2xl w-80"
      >
        <h2 className="text-2xl mb-6 text-center font-semibold text-white">
          Create Account
        </h2>

        {/* EMAIL */}
        <input
          className="w-full p-2 mb-3 rounded text-black"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* PASSWORD */}
        <input
          className="w-full p-2 mb-4 rounded text-black"
          placeholder="Password"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* BUTTON */}
        <button
          onClick={handleRegister}
          disabled={loading}
          className="bg-purple-500 hover:bg-purple-600 w-full p-2 rounded mb-3 text-white"
        >
          {loading ? "Registering..." : "Register"}
        </button>

        {/* LOGIN LINK */}
        <p className="text-sm text-center text-gray-300">
          Already have an account?{" "}
          <Link to="/" className="text-purple-400 underline">
            Login
          </Link>
        </p>
      </motion.div>
    </div>
  );
}