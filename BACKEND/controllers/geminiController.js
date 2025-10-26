import axios from "axios";
import moment from "moment";

// Helper function to map frontend context to Gemini format
const formatContextForGemini = (context) => {
    if (!Array.isArray(context) || context.length === 0) return [];

    return context.map(msg => ({
        role: msg.sender === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
    }));
};

export const respondToPrompt = async (req, res, next) => {
  try {
    // 1. ✨ FIX: Destructure 'context' from the request body
    const { prompt, context } = req.body; 

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ response: "Invalid prompt received." });
    }

    const lowerPrompt = prompt.toLowerCase();

    // Helper to detect Hindi
    const isHindi = /[\u0900-\u097F]/.test(prompt);

    // --- Intent-Based Responses (Time, Date, etc.) ---

    // 🕒 Time
    if (lowerPrompt.includes("time")) {
      const time = moment().format("h:mm A");
      return res.json({ response: isHindi ? `वर्तमान समय है ${time}` : `The current time is ${time}.` });
    }

    // 📅 Date
    if (lowerPrompt.includes("date")) {
      const date = moment().format("MMMM Do, YYYY");
      return res.json({ response: isHindi ? `आज की तारीख है ${date}` : `Today's date is ${date}.` });
    }

    // 📆 Day
    if (lowerPrompt.includes("day")) {
      const day = moment().format("dddd");
      return res.json({ response: isHindi ? `आज ${day} है` : `Today is ${day}.` });
    }

    // 🌦 Weather (Google search only — no API)
    if (lowerPrompt.includes("weather")) {
      const cityMatch = prompt.match(/in\s+([A-Za-z\s]+)/i);
      const city = cityMatch ? cityMatch[1].trim() : "your city";
      return res.json({
        response: isHindi
          ? `यहाँ ${city} का नवीनतम मौसम है (Google पर देखें)।`
          : `Here’s the latest weather for ${city} on Google.`,
        action: "open_url",
        url: `https://www.google.com/search?q=weather+in+${encodeURIComponent(city)}`,
      });
    }

    // 🔍 Google Search
    if (lowerPrompt.includes("on google") || lowerPrompt.includes("search")) {
      const queryMatch = prompt.match(/(?:on google|search\s+for)?\s*(.+)/i);
      const query = queryMatch ? queryMatch[1].trim() : prompt;
      return res.json({
        response: isHindi
          ? `"${query}" के लिए Google पर खोज रहे हैं...`
          : `Searching Google for "${query}"...`,
        action: "open_url",
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      });
    }

    // ▶️ YouTube
    if (lowerPrompt.includes("on youtube") || lowerPrompt.includes("play")) {
      const queryMatch = prompt.match(/(?:play|on youtube)?\s*(.+)/i);
      const query = queryMatch ? queryMatch[1].trim() : "music";
      return res.json({
        response: isHindi
          ? `"${query}" को YouTube पर चला रहे हैं।`
          : `Playing "${query}" on YouTube.`,
        action: "open_url",
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      });
    }

    // 📸 Image generation
    if (lowerPrompt.includes("generate image") || lowerPrompt.includes("create image")) {
      try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
        const geminiRes = await axios.post(geminiUrl, {
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        });

        const base64Img = geminiRes.data?.candidates?.[0]?.content?.parts?.[0]?.inline_data?.data;

        if (base64Img) {
          return res.json({
            response: isHindi ? "यहाँ आपकी बनाई गई छवि है!" : "Here’s the image I generated!",
            image: `data:image/png;base64,${base64Img}`,
          });
        } else {
          return res.json({ response: isHindi ? "अभी छवि नहीं बनाई जा सकी।" : "I couldn’t generate an image right now." });
        }
      } catch {
        return res.json({ response: isHindi ? "चित्र निर्माण विफल। बाद में प्रयास करें।" : "Image generation failed. Try again later." });
      }
    }

    // --- 🤖 Gemini fallback AI (Now with Context/History) ---
    
    // 2. ✨ FIX: Format the incoming context for the Gemini API
    const chatHistory = formatContextForGemini(context);
    
    // 3. Construct the full conversation including the new user prompt
    const fullContents = [
        ...chatHistory,
        { role: "user", parts: [{ text: prompt }] }
    ];

    const geminiUrl = `${process.env.GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`;
    const systemPrompt = `
      You are a friendly AI assistant.
      Your current location is India and the current time is ${moment().format("h:mm A, MMMM Do, YYYY")}.
      Answer in ${isHindi ? "Hindi" : "English"} according to the user's input.
      Keep responses short and natural.
      Maintain the context of the conversation using the provided history.
    `;

    const geminiRes = await axios.post(geminiUrl, {
      // 4. ✨ FIX: Use the full contents array for history-aware response
      contents: fullContents,
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: { temperature: 0.7, maxOutputTokens: 300 },
    });

    const text = geminiRes.data?.candidates?.[0]?.content?.parts?.[0]?.text || (isHindi ? "अभी सही उत्तर नहीं मिला।" : "I couldn’t find a proper answer right now.");

    return res.json({ response: text });
  } catch (error) {
    console.error("🔥 GeminiController error:", error.message);
    return res.status(500).json({
      response: "Server error occurred. Please try again.",
      error: error.message,
    });
  }
};