import AIInteraction from "../models/aiModel.js";

// Add AI interaction
export const addAIInteraction = async (req, res) => {
  try {
    const { prompt, response, modelUsed, tokensUsed, sentiment } = req.body;

    const newEntry = await AIInteraction.create({
      userId: req.user.id,
      prompt,
      response,
      modelUsed,
      tokensUsed,
      sentiment,
    });

    res.status(201).json({ message: "AI interaction saved", data: newEntry });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all AI interactions for logged-in user
export const getUserAIInteractions = async (req, res) => {
  try {
    const interactions = await AIInteraction.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(interactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
