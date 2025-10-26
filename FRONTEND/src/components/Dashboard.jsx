import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// Default assistant images
import assistant1 from "../download.jpeg";
import assistant2 from "../download 2.jpeg";
import assistant3 from "../download 3.jpeg";

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [assistants, setAssistants] = useState([
    { name: "AI Helper", img: assistant1 },
    { name: "Tech Buddy", img: assistant2 },
    { name: "Study Mate", img: assistant3 },
  ]);
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState(null);

  // Load user from localStorage
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser) return navigate("/login");
    setUser(storedUser);

    if (storedUser.assistantName && storedUser.assistantDP) {
      setAssistants((prev) => [
        ...prev,
        { name: storedUser.assistantName, img: storedUser.assistantDP },
      ]);
      setSelected({
        name: storedUser.assistantName,
        img: storedUser.assistantDP,
      });
    }
  }, [navigate]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 1500);
  };

  const selectAssistant = (assistant) => {
    setSelected(assistant);
    showToast(`${assistant.name} selected!`);
  };

  const handleNext = () => {
    if (!selected) return showToast("Please select an assistant first!");

    const updatedUser = {
      ...user,
      assistantDP: selected.img,
      assistantName: selected.name,
    };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
    navigate("/assistant-details");
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0">
        <div className="absolute w-full h-full bg-gradient-to-tr from-purple-900 via-indigo-900 to-black animate-gradient-x"></div>
        <div className="absolute w-full h-full bg-gradient-to-br from-pink-700 via-purple-800 to-indigo-900 opacity-50 animate-gradient-y"></div>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-white/20 rounded-full w-2 h-2 animate-floating"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 bg-green-500 text-white px-5 py-3 rounded-lg shadow-lg animate-slide-in z-50">
          {toast}
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto p-8 text-white">
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-4xl font-extrabold tracking-tight">
            Welcome, <span className="text-pink-400">{user.username}</span>
          </h1>
          <button
            onClick={handleLogout}
            className="px-5 py-2 bg-red-600 rounded-full shadow-lg hover:bg-red-500 hover:scale-105 transition transform duration-300"
          >
            Logout
          </button>
        </div>

        {/* Assistants */}
        <h2 className="text-3xl font-semibold mb-6 text-center sm:text-left">
          Choose Your Assistant
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {assistants.map((assistant, idx) => (
            <div
              key={idx}
              onClick={() => selectAssistant(assistant)}
              className={`relative bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-xl hover:scale-105 transform transition duration-300 cursor-pointer text-center
                ${selected?.img === assistant.img ? "ring-4 ring-green-400" : ""}
              `}
            >
              <div className="w-36 h-36 mx-auto mb-4 rounded-full overflow-hidden border-4 border-white/30 shadow-lg">
                <img
                  src={assistant.img}
                  alt={assistant.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-xl font-bold text-white">{assistant.name}</h3>
              {selected?.img === assistant.img && (
                <span className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-sm animate-pulse shadow-lg">
                  Selected
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Next button */}
        <div className="text-center mt-12">
          <button
            onClick={handleNext}
            disabled={!selected}
            className={`px-8 py-4 rounded-3xl text-xl font-semibold text-white transition-transform duration-300
              ${selected ? "bg-gradient-to-r from-green-500 to-green-700 hover:scale-105" : "bg-gray-700 cursor-not-allowed"}
            `}
          >
            Next →
          </button>
        </div>
      </div>

      {/* Animations */}
      <style>
        {`
          @keyframes gradient-x {0%,100% { background-position: 0% 50%; }50% { background-position: 100% 50%; }}
          .animate-gradient-x {background-size: 200% 200%; animation: gradient-x 15s ease infinite;}
          @keyframes gradient-y {0%,100% { background-position: 50% 0%; }50% { background-position: 50% 100%; }}
          .animate-gradient-y {background-size: 200% 200%; animation: gradient-y 20s ease infinite;}
          @keyframes floating {0% { transform: translateY(0) translateX(0); opacity: 0.5; }50% { transform: translateY(-20px) translateX(10px); opacity: 1; }100% { transform: translateY(0) translateX(0); opacity: 0.5; }}
          .animate-floating {animation: floating 6s ease-in-out infinite;}
          @keyframes slide-in {0% { transform: translateX(100%); opacity: 0; }100% { transform: translateX(0); opacity: 1; }}
          .animate-slide-in {animation: slide-in 0.3s ease forwards;}
        `}
      </style>
    </div>
  );
};

export default Dashboard;
