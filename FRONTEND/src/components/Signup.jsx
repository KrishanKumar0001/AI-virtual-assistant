import React, { useState } from "react";
import API from "../api.js";
import { useNavigate } from "react-router-dom";
import bgImage from "../2.jpg";

const Signup = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/signup", { username, email, password });

      setToast("Signup Successful 🎉");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setToast(err.response?.data?.message || "Signup Failed ⚠️");
      setTimeout(() => setToast(null), 2000);
    }
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gray-900"
      style={{ backgroundImage: `url(${bgImage})`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

      {/* Floating gradient blobs */}
      <div className="absolute top-[-100px] left-[-100px] w-96 h-96 rounded-full bg-gradient-to-tr from-purple-400 via-pink-500 to-indigo-500 opacity-50 filter blur-3xl animate-blob"></div>
      <div className="absolute bottom-[-120px] right-[-120px] w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-pink-500 via-purple-600 to-blue-400 opacity-50 filter blur-3xl animate-blob animation-delay-10s"></div>

      {/* Toast notification */}
      {toast && (
        <div className="fixed top-5 right-5 bg-green-500 text-white px-5 py-3 rounded-lg shadow-lg animate-slide-in z-50">
          {toast}
        </div>
      )}

      {/* Signup card */}
      <div className="relative z-10 w-full max-w-md p-8 bg-white/10 rounded-3xl shadow-2xl backdrop-blur-xl text-white flex flex-col items-center">
        <h2 className="text-3xl font-extrabold mb-6 text-white text-shadow-lg">Sign Up</h2>

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          {/* Username */}
          <div className="relative">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              required
              className="w-full px-4 py-3 rounded-xl bg-white/20 placeholder-white/70 focus:bg-white/30 focus:outline-none border border-white/30 transition-all"
            />
          </div>

          {/* Email */}
          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
              className="w-full px-4 py-3 rounded-xl bg-white/20 placeholder-white/70 focus:bg-white/30 focus:outline-none border border-white/30 transition-all"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              className="w-full px-4 py-3 rounded-xl bg-white/20 placeholder-white/70 focus:bg-white/30 focus:outline-none border border-white/30 transition-all"
            />
            <span
              className="absolute right-4 top-3 text-sm cursor-pointer select-none text-cyan-400 hover:text-pink-400 transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-pink-500 hover:from-cyan-300 hover:to-pink-400 transition-transform transform hover:scale-105 font-bold text-black shadow-lg"
          >
            Sign Up
          </button>
        </form>

        <p className="text-center mt-5 text-white">
          Already have an account?{" "}
          <span
            className="text-cyan-400 cursor-pointer hover:text-pink-400 underline transition-colors"
            onClick={() => navigate("/login")}
          >
            Login
          </span>
        </p>
      </div>

      {/* Tailwind animations */}
      <style>
        {`
          @keyframes blob {
            0%,100% { transform: translate(0,0) scale(1); }
            33% { transform: translate(30px, -50px) scale(1.1); }
            66% { transform: translate(-20px, 30px) scale(0.9); }
          }
          .animate-blob { animation: blob 20s infinite; }
          .animation-delay-10s { animation-delay: 10s; }

          @keyframes slide-in {
            0% { transform: translateX(100%); opacity: 0; }
            100% { transform: translateX(0); opacity: 1; }
          }
          .animate-slide-in { animation: slide-in 0.3s ease forwards; }

          .text-shadow-lg {
            text-shadow: 0 0 10px rgba(0,255,255,0.5);
          }
        `}
      </style>
    </div>
  );
};

export default Signup;
