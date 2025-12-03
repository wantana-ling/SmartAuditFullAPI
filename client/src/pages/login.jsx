import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

const Login = () => {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    // เคลียร์ของเก่าที่เคย login ค้างไว้
    setError("");
    localStorage.removeItem("user_id");
    localStorage.removeItem("admin");
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedUserId = userId.trim();

    // เช็คฟอร์มฝั่งหน้าเว็บก่อน
    if (!trimmedUserId || !password) {
      setError("Please enter user ID and password");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/login`,
        { user_id: trimmedUserId, password },
        { headers: { "Content-Type": "application/json" } }
      );

      const adminData = response.data?.admin_info;

      if (!adminData) {
        setError("Invalid response from server");
        return;
      }

      localStorage.setItem("user_id", adminData.user_id);
      localStorage.setItem("admin", JSON.stringify(adminData));

      navigate("/dashboard");
    } catch (err) {
      const status = err.response?.status;

      if (status === 429) {
        setError("Too many attempts. Please wait a moment.");
      } else if (status === 401) {
        setError("Invalid user ID or password");
      } else {
        setError("Login failed. Please try again.");
      }

      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-screen">
      <div className="h-full flex flex-col md:flex-row justify-between items-center py-10 overflow-hidden">
        {/* ฝั่งโลโก้บริษัท */}
        <div className="min-w-[50vw] text-center px-4">
          <img
            src="../img/company_logo.JPG"
            alt="company_logo"
            className="w-3/5 mx-auto"
          />
        </div>

        {/* ฝั่งฟอร์มล็อกอิน */}
        <div className="min-w-[50vw] h-full rounded-l-[60px] bg-gradient-to-b from-[#1A2DAC] to-[#0B1246] flex justify-center px-6">
          <div className="w-full max-w-[560px] flex flex-col justify-center items-center text-white gap-5">
            <h1 className="text-3xl font-bold">Login</h1>

            {error && <p className="text-red-400">{error}</p>}

            <form onSubmit={handleLogin} className="w-full">
              <div className="flex flex-col gap-5">
                {/* USER ID */}
                <input
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  required
                  placeholder="User ID"
                  className="w-full px-5 py-5 rounded-2xl bg-[#F1F3FF] text-base text-gray-900 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#4DB1D6]"
                />

                {/* PASSWORD */}
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Password"
                    className="w-full px-5 py-5 rounded-2xl bg-[#F1F3FF] text-base text-gray-900 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#4DB1D6]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-5 text-[20px] text-gray-400"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-5 py-5 rounded-2xl bg-[#4DB1D6] text-white text-lg font-semibold disabled:opacity-70 disabled:cursor-not-allowed hover:brightness-110 transition"
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
