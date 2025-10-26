import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const AssistantDetails = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [assistantName, setAssistantName] = useState("");
  const [toast, setToast] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return navigate("/login");
    try {
      const parsedUser = JSON.parse(storedUser);
      if (!parsedUser.assistantDP) return navigate("/dashboard");
      setUser(parsedUser);
      setAssistantName(parsedUser.assistantName || "");
    } catch {
      navigate("/login");
    }
  }, [navigate]);

  // Track mouse for parallax
  const handleMouseMove = (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;
    setMousePos({ x, y });
  };

  const handleCreate = () => {
    if (!assistantName.trim()) {
      setToast("Please enter a name for your assistant!");
      setTimeout(() => setToast(null), 1500);
      return;
    }

    const updatedUser = { ...user, assistantName: assistantName.trim() };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setToast(`Assistant "${assistantName}" created!`);
    setTimeout(() => navigate("/chat"), 1500);
  };

  if (!user) return null;

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex flex-col items-center justify-center p-8 text-white overflow-hidden"
      style={{
        backgroundImage: `url(${user.assistantDP})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        transform: `translate3d(${mousePos.x / 2}px, ${mousePos.y / 2}px, 0)`,
      }}
    >
      {/* Dark overlay with animated gradient */}
      <div className="absolute inset-0 bg-black/70 before:absolute before:inset-0 before:bg-gradient-to-tr before:from-purple-900 before:via-indigo-900 before:to-pink-800 before:opacity-30 before:animate-gradient-x"></div>

      {/* Toast notification */}
      {toast && (
        <div className="fixed top-5 right-5 bg-green-500 text-white px-5 py-3 rounded-lg shadow-lg animate-slide-in z-50">
          {toast}
        </div>
      )}

      {/* Main glass card */}
      <div
        className="relative z-10 text-center max-w-md w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl p-8 flex flex-col items-center overflow-hidden"
        style={{
          transform: `translate3d(${mousePos.x / 5}px, ${mousePos.y / 5}px, 0)`,
        }}
      >
        <h1 className="text-3xl font-bold mb-6 text-white">Your Assistant Details</h1>

        {/* Floating particles inside card */}
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-white/20 animate-floating"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 5}s`,
            }}
          />
        ))}

        {/* Assistant Image with hover effect */}
        <div className="relative w-48 h-48 mb-4 rounded-full overflow-hidden border-4 border-gradient-to-r from-purple-400 via-pink-500 to-indigo-500 shadow-xl transform transition-transform duration-300 hover:scale-105 hover:rotate-2 animate-pulse-slow">
          <img
            src={user.assistantDP}
            alt={assistantName}
            className="w-full h-full object-cover"
          />
        </div>

        <input
          type="text"
          value={assistantName}
          onChange={(e) => setAssistantName(e.target.value)}
          placeholder="Enter your assistant's name"
          className="mt-2 p-3 w-full rounded-xl text-black text-center font-semibold placeholder-gray-600 border-2 border-white/30 focus:border-gradient-to-r focus:from-purple-400 focus:via-pink-500 focus:to-indigo-500 outline-none transition-all duration-300"
        />

        <button
          onClick={handleCreate}
          className="mt-6 px-6 py-3 bg-gradient-to-r from-green-500 to-green-700 hover:from-green-400 hover:to-green-600 rounded-xl text-lg font-semibold text-white shadow-lg transform hover:scale-105 transition-transform duration-300"
        >
          Create & Start Chat
        </button>
      </div>

      <style>
        {`
          @keyframes gradient-x {
            0%,100% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
          }
          .animate-gradient-x {
            background-size: 200% 200%;
            animation: gradient-x 15s ease infinite;
          }

          @keyframes slide-in {
            0% { transform: translateX(100%); opacity: 0; }
            100% { transform: translateX(0); opacity: 1; }
          }
          .animate-slide-in {
            animation: slide-in 0.3s ease forwards;
          }

          @keyframes pulse-slow {
            0%,100% { transform: scale(1); }
            50% { transform: scale(1.03); }
          }
          .animate-pulse-slow {
            animation: pulse-slow 3s ease-in-out infinite;
          }

          @keyframes floating {
            0% { transform: translateY(0) translateX(0); opacity: 0.5; }
            50% { transform: translateY(-10px) translateX(5px); opacity: 1; }
            100% { transform: translateY(0) translateX(0); opacity: 0.5; }
          }
          .animate-floating {
            animation: floating 6s ease-in-out infinite;
          }
        `}
      </style>
    </div>
  );
};

export default AssistantDetails;
