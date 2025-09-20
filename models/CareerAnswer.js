const mongoose = require('mongoose');

const careerAnswerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerUser', required: true },
  questionId: { type: Number, required: true },
  questionText: { type: String },
  answer: { type: String },
});

module.exports = mongoose.model('CareerAnswer', careerAnswerSchema);
