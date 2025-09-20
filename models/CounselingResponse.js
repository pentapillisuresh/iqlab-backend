import mongoose from "mongoose";

const answerSchema = new mongoose.Schema({
  questionId: Number,
  answer: String
});

const counselingResponseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  answers: [answerSchema],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("CounselingResponse", counselingResponseSchema);
