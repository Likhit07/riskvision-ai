import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../api/axios";
import toast from "react-hot-toast";

export default function Verify() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    try {
      setLoading(true);

      const res = await API.post("/auth/verify", {
        email,
        otp,
      });

      // ✅ SUCCESS IF TOKEN EXISTS
      if (res.data.access_token) {
        toast.success("Verified & Logged in 🎉");

        // 🔥 SAVE TOKEN
        localStorage.setItem("token", res.data.access_token);

        // 🔥 REDIRECT TO DASHBOARD
        navigate("/dashboard");
      } else {
        toast.error("Invalid OTP");
      }

    } catch (err) {
      console.log(err.response?.data);

      toast.error(
        err.response?.data?.detail || "OTP verification failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // 🔥 RESEND OTP
  const handleResend = async () => {
    try {
      await API.post("/auth/resend-otp", { email });
      toast.success("OTP resent 📩");
    } catch {
      toast.error("Failed to resend OTP");
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100">

      <div className="bg-white p-6 rounded-xl shadow-lg w-80">

        <h2 className="text-xl mb-4 text-center font-semibold text-gray-800">
          Verify OTP
        </h2>

        {/* EMAIL */}
        <input
          value={email}
          disabled
          className="w-full p-2 mb-3 border rounded bg-gray-100 text-gray-600"
        />

        {/* OTP */}
        <input
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          className="w-full p-2 mb-3 border rounded text-black"
        />

        {/* VERIFY BUTTON */}
        <button
          onClick={handleVerify}
          disabled={loading}
          className="bg-green-500 hover:bg-green-600 w-full p-2 rounded text-white mb-2"
        >
          {loading ? "Verifying..." : "Verify"}
        </button>

        {/* RESEND */}
        <p
          onClick={handleResend}
          className="text-sm text-blue-500 text-center cursor-pointer hover:underline"
        >
          Resend OTP
        </p>

      </div>
    </div>
  );
}