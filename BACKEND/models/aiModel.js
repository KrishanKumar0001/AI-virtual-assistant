// models/aiModel.js
import mongoose from "mongoose";

const aiSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // optional: if you add user schema later
    },
    prompt: {
      type: String,
      required: true,
      trim: true,
    },
    response: {
      type: String,
      required: true,
    },
    modelUsed: {
      type: String,
      default: "gemini-1.5-pro", // or "gpt-5", etc.
    },
    tokensUsed: {
      type: Number,
      default: 0,
    },
    sentiment: {
      type: String,
      enum: ["positive", "neutral", "negative"],
      default: "neutral",
    },
    metadata: {
      type: Object,
      default: {},
    },
  },
  { timestamps: true }
);

const AIInteraction = mongoose.model("AIInteraction", aiSchema);
export default AIInteraction;
