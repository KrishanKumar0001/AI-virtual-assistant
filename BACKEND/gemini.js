import axios from "axios";

/**
 * Call the Gemini API to get a structured JSON response from the virtual assistant.
 * @param {string} prompt - The user's input.
 * @param {string} assistantName - Name of the virtual assistant.
 * @param {string} authorName - Name of the assistant's creator.
 * @returns {Promise<string>} - The raw JSON string from Gemini API.
 */
const getGeminiResponse = async (prompt, assistantName, authorName) => {
  const apiUrl = `${process.env.GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`;
  
  // Define system prompt to instruct the assistant to respond in JSON only
  const systemPrompt = `You are a voice-enabled virtual assistant named ${assistantName} created by ${authorName}.
Respond in JSON ONLY with "type", "userInput", and "response".`;

  // Request body for Gemini API
  const requestBody = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: { responseMimeType: "application/json" },
  };

  try {
    const result = await axios.post(apiUrl, requestBody);

    // Extract the generated JSON text
    const generatedText = result.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error("Empty response from Gemini API");
    }

    return generatedText; // Controller can parse this JSON string
  } catch (error) {
    console.error("🔥 Gemini API error:", error.response?.status || "", error.message);
    throw new Error("Failed to get response from assistant API");
  }
};

export default getGeminiResponse;
