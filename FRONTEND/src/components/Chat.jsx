import React, { useEffect, useState, useRef, useMemo } from "react";
import {
  Mic,
  Send,
  Square,
  LogOut,
  Loader2,
  Trash2,
  Sun,
  Moon,
  Zap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

// --- Custom CSS/Keyframes for Modern Animations (usually in global CSS) ---
// *NOTE: For this single-file component, we'll apply these as inline styles where necessary,
// but they are conceptually defined here for Tailwind/CSS context.*
//
// Keyframes:
// @keyframes slideUp { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
// @keyframes pulseGlow { 0%, 100% { opacity: 1; box-shadow: 0 0 5px currentColor; } 50% { opacity: 0.8; box-shadow: 0 0 20px currentColor; } }
// @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

// --- THEME CONFIGURATION FOR MODERN LOOK ---
const themes = {
  // 💡 DARK THEME: Deep space, high contrast, Teal accent (more vibrant)
  dark: {
    bg: "bg-gray-950 bg-gradient-to-br from-gray-900 to-gray-950", // Deeper Background
    text: "text-gray-100",
    headerBg: "bg-gray-800/60 backdrop-blur-xl border-gray-700/50", // More aggressive blur/transparency
    inputBg: "bg-gray-800/70",
    inputFocusRing: "ring-cyan-400", // Changed to cyan for a crisper glow
    userBubble: "bg-cyan-600 text-white shadow-3xl shadow-cyan-700/60 rounded-bl-xl rounded-tr-xl", // Sharper Shadow, Asymmetric Radius
    assistantBubble: "bg-gray-700 text-gray-100 shadow-3xl shadow-gray-900/70 rounded-br-xl rounded-tl-xl", // Sharper Shadow, Asymmetric Radius
    accent: "text-cyan-400", // Changed to cyan for a crisper glow
    accentButton: "bg-cyan-600 hover:bg-cyan-500 transition-all duration-300",
    border: "border-cyan-500",
  },
  // 💡 LIGHT THEME: Soft porcelain, clean blue accent (more vibrant)
  light: {
    bg: "bg-white bg-gradient-to-br from-gray-100 to-white",
    text: "text-gray-900",
    headerBg: "bg-white/70 backdrop-blur-xl border-gray-300/50",
    inputBg: "bg-gray-100/80",
    inputFocusRing: "ring-blue-500",
    userBubble: "bg-blue-600 text-white shadow-3xl shadow-blue-700/50 rounded-bl-xl rounded-tr-xl",
    assistantBubble: "bg-gray-100 text-gray-800 shadow-3xl shadow-gray-300/80 rounded-br-xl rounded-tl-xl",
    accent: "text-blue-600",
    accentButton: "bg-blue-600 hover:bg-blue-700 transition-all duration-300",
    border: "border-blue-500",
  },
};

// Custom inline style for a subtle "frosted glass" effect
const frostedGlassStyle = (theme) => ({
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)', // Safari support
  border: `1px solid ${theme === 'dark' ? 'rgba(75, 85, 99, 0.4)' : 'rgba(209, 213, 219, 0.6)'}`, // Subtle border
  boxShadow: theme === 'dark' ? '0 4px 30px rgba(0, 0, 0, 0.5)' : '0 4px 30px rgba(0, 0, 0, 0.1)',
});

// --- Helper function for Hindi Detection ---
const isHindi = (text) => {
  const hindiRegex = /[\u0900-\u097F]/;
  return hindiRegex.test(text);
};

// --- Helper function for Female Voice Selection ---
const getFemaleVoice = () => {
  const voices = window.speechSynthesis.getVoices();
  const femaleVoice = voices.find(
    voice => voice.name.toLowerCase().includes('female') &&
             (voice.lang.startsWith('en-IN') || voice.lang.startsWith('hi-IN') || voice.lang.startsWith('en-US'))
  ) || voices.find(
    voice => voice.name.toLowerCase().includes('female')
  );

  return femaleVoice;
};

const Chat = () => {
  const [user, setUser] = useState(null);
  const [assistantName, setAssistantName] = useState("AI Core");
  const [assistantDP, setAssistantDP] = useState("/default-avatar.png");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [theme, setTheme] = useState("dark");

  const messagesEndRef = useRef(null);
  const utteranceRef = useRef(null);
  const navigate = useNavigate();

  const currentTheme = themes[theme];

  const contextMessages = useMemo(() => {
    return messages.slice(-10).map(msg => ({
      sender: msg.sender,
      text: msg.text
    }));
  }, [messages]);

  // --- Load user data and theme preference ---
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser) return navigate("/login");
    setUser(storedUser);
    setAssistantName(storedUser.assistantName || "AI Core");
    setAssistantDP(storedUser.assistantDP || "/default-avatar.png");

    const storedTheme = localStorage.getItem("theme") || "dark";
    setTheme(storedTheme);
  }, [navigate]);


  // --- Auto scroll ---
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --- Theme Toggle ---
  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  };

  // --- Clear Chat History ---
  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to delete this conversation?")) {
      setMessages([]);
    }
  };

  // --- Logout (functionality unchanged) ---
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  // --- Voice input (Functionality unchanged) ---
  const startListening = () => {
    if (!("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
      alert("Your browser does not support Speech Recognition!");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setInput(text);
      handleSend(null, text);
    };

    recognition.onerror = (err) => {
      console.error("SpeechRecognition error:", err);
      setListening(false);
    };

    recognition.onend = () => setListening(false);
    recognition.start();
  };

  // --- Text-to-speech (Functionality unchanged) ---
  const startSpeaking = (text) => {
    stopSpeaking();
    if (!window.speechSynthesis) return;

    const utterance = new SpeechSynthesisUtterance(text);

    const voice = getFemaleVoice();
    if (voice) {
      utterance.voice = voice;
    } else {
        utterance.lang = isHindi(text) ? "hi-IN" : "en-US";
    }

    utterance.pitch = 1;
    utterance.rate = 1;
    utterance.volume = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  };

  // --- Send message (Functionality unchanged) ---
  const handleSend = async (e, speechInput = null) => {
    e?.preventDefault();
    const currentInput = speechInput || input.trim();
    if (!currentInput || loading || isSending) return;

    const userMsg = { sender: "user", text: currentInput };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsSending(true);
    setLoading(true);

    const isInputHindi = isHindi(currentInput);
    const promptModifier = isInputHindi ?
      `Answer this in Hindi: ${currentInput}` :
      currentInput;

    try {
      const payload = {
        prompt: promptModifier,
        context: contextMessages,
      };

      const res = await fetch("http://localhost:5000/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      const assistantMsg = { sender: "assistant", text: data.response, image: data.image || null };
      setMessages((prev) => [...prev, assistantMsg]);

      startSpeaking(data.response);

      if (data.action === "open_url" && data.url) window.open(data.url, "_blank");
    } catch (err) {
      console.error(err.message);
      setMessages((prev) => [...prev, { sender: "assistant", text: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
      setIsSending(false);
    }
  };

  // --- Message Bubble Component (Modern Asymmetric Style) ---
  const MessageBubble = ({ msg, isUser }) => (
    <div
      // Use explicit `animation` style for the custom slide-up effect
      style={{ animation: 'slideUp 0.5s ease-out forwards' }}
      className={`p-4 max-w-xs sm:max-w-md lg:max-w-lg transition-all duration-300 transform
        ${isUser
          ? `${currentTheme.userBubble} rounded-tr-none self-end` // Removed redundant rounded-3xl, kept specific rounded-tr-none for modern look
          : `${currentTheme.assistantBubble} rounded-tl-none` // Removed redundant rounded-3xl, kept specific rounded-tl-none for modern look
        } rounded-3xl`}
    >
      <div className="text-xs font-bold mb-1 opacity-90">
        {isUser ? user?.authorName || "You" : assistantName}
      </div>
      <div className="text-base break-words leading-relaxed whitespace-pre-wrap">{msg.text}</div>
      {msg.image && (
        <img
          src={msg.image}
          alt="Generated"
          // Added a more pronounced shadow/glow for the image
          className={`rounded-xl mt-3 max-w-full border-2 ${currentTheme.border} p-0.5 shadow-xl transition duration-500 hover:scale-[1.02] hover:shadow-3xl`}
        />
      )}
    </div>
  );

  return (
    // 💡 ENHANCEMENT: Added 'min-h-screen' and 'overflow-hidden' for full-screen stability
    <div className={`flex flex-col min-h-screen ${currentTheme.bg} ${currentTheme.text} font-sans antialiased transition-colors duration-500 overflow-hidden`}>

      {/* --- Header (Clean, Floating Glass Bar) --- */}
      <header
        className={`flex items-center justify-between p-4 sticky top-0 z-20 shadow-xl transition-all duration-500`}
        // Apply the modern frosted glass effect
        style={{ ...frostedGlassStyle(theme), backgroundColor: currentTheme.headerBg.split(' ')[0] }}
      >
        <div className="flex items-center space-x-4">
          <img
            src={assistantDP}
            alt={assistantName}
            // 💡 ENHANCEMENT: Increased avatar size and shadow for prominence
            className={`w-16 h-16 rounded-full object-cover border-4 ${currentTheme.border} p-0.5 shadow-2xl transition duration-500 filter drop-shadow-2xl`}
          />
          <div>
            <h2 className={`text-2xl font-black ${currentTheme.accent}`}>{assistantName}</h2>
            {loading ? (
              // 💡 ENHANCEMENT: Enhanced loading animation with brighter pulse
              <span
                className={`flex items-center text-sm font-medium ${currentTheme.accent}`}
                style={{ animation: 'pulseGlow 1.5s infinite alternate' }} // Use custom animation
              >
                <Loader2 size={16} className="mr-1 animate-spin" /> Thinking...
              </span>
            ) : (
              // 💡 ENHANCEMENT: 'Ready' state with a subtle, non-intrusive glow
              <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-lime-400' : 'text-green-700'} flex items-center`}>
                <Zap size={14} className="inline mr-1 fill-current" /> Online
              </span>
            )}
          </div>
        </div>

        {/* --- Controls (Theme, Clear, Logout) --- */}
        <div className="flex items-center space-x-3">
            <button
            onClick={handleClearChat}
            className="p-3 rounded-full bg-red-600/90 hover:bg-red-700 text-white shadow-lg transition duration-300 transform hover:scale-110 active:scale-90 ring-2 ring-red-500/50"
            title="Clear Conversation"
          >
            <Trash2 size={20} />
          </button>
          <button
            onClick={toggleTheme}
            className={`p-3 rounded-full transition duration-300 transform hover:scale-110 active:scale-90 ${currentTheme.accentButton} text-white shadow-xl ring-2 ring-white/50`}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center bg-gray-600/70 hover:bg-gray-700 text-white px-4 py-3 rounded-xl shadow-lg transition duration-300 transform hover:scale-105 active:scale-95"
            title="Sign Out"
          >
            <LogOut size={18} className="mr-1"/> Logout
          </button>
        </div>
      </header>

      {/* --- Messages Area (with subtle texture/gradient effect for modern feel) --- */}
      <main className="flex-1 overflow-y-auto p-6 space-y-5">
        <div className="min-h-full flex flex-col justify-end">
          {messages.length === 0 && (
            <div
              className={`text-center py-20 ${currentTheme.accent} opacity-60`}
              style={{ animation: 'fadeIn 1s ease-in forwards' }} // Use custom animation
            >
              <h3 className="text-3xl font-light">Start your conversation with **{assistantName}**</h3>
              <p className="text-sm mt-2">Try asking a question using text or voice input!</p>
            </div>
          )}
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"} mb-4`}>
              <MessageBubble msg={msg} isUser={msg.sender === "user"} />
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* --- Input / Footer (Modern Floating Glass Bar) --- */}
      <footer
        className={`p-4 shadow-4xl flex items-center space-x-4 sticky bottom-0 z-20 transition-all duration-500`}
        // Apply the modern frosted glass effect
        style={{ ...frostedGlassStyle(theme), backgroundColor: currentTheme.headerBg.split(' ')[0] }}
      >
        <button
          onClick={startListening}
          // 💡 ENHANCEMENT: Uses 'animate-pulse-glow' when idle and a deep ring when listening
          className={`p-4 rounded-full shadow-2xl transition-all duration-300 ${
            listening
              ? "bg-red-500 ring-4 ring-red-300/70 animate-pulse text-white transform scale-110"
              : `${currentTheme.accentButton} text-white transform hover:scale-105`
          } ring-offset-2 ring-offset-currentTheme.bg/50`}
          style={!listening ? { animation: 'pulseGlow 1.5s infinite alternate', '--glow-color': currentTheme.accent.split('-')[1] } : {}} // Custom pulse on the mic
          title={listening ? "Listening..." : "Start Voice Input"}
        >
          <Mic size={24} />
        </button>

        <form onSubmit={handleSend} className="flex flex-1 items-center space-x-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message or use the mic..."
            // 💡 ENHANCEMENT: Larger, rounded-full input with a prominent focus ring
            className={`flex-1 p-4 rounded-full border-2 border-transparent ${currentTheme.inputBg} ${currentTheme.text} placeholder-gray-400 focus:outline-none focus:ring-4 ${currentTheme.inputFocusRing} transition duration-200 text-lg shadow-inner`}
            disabled={loading}
          />
          <button
            type="submit"
            // 💡 ENHANCEMENT: Larger, more expressive send button
            className={`p-4 ${currentTheme.accentButton} rounded-full text-white shadow-2xl transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95`}
            disabled={loading || !input.trim()}
            title="Send Message"
          >
            {isSending ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} />}
          </button>
        </form>

        <button
          onClick={stopSpeaking}
          // 💡 ENHANCEMENT: Distinctive yellow button with a bright ring when active
          className={`p-4 rounded-full shadow-2xl transition duration-300 ${
            !speaking
              ? "bg-gray-600/50 text-gray-400 cursor-not-allowed opacity-70"
              : "bg-yellow-500 hover:bg-yellow-400 text-gray-900 transform hover:scale-105 ring-4 ring-yellow-300/70"
          }`}
          disabled={!speaking}
          title="Stop Speaking"
        >
          <Square size={24} />
        </button>
      </footer>
    </div>
  );
};

export default Chat;