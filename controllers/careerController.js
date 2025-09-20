const CareerUser = require('../models/CareerUser');
const CareerAnswer = require('../models/CareerAnswer');
const pdfService = require('../services/pdfService');

exports.registerCareerUser = async (req, res, next) => {
  try {
    const { name, email, phone, address } = req.body;
    const user = new CareerUser({ name, email, phone, address });
    await user.save();
    res.status(201).json({ message: 'Career user registered', user });
  } catch (err) { next(err); }
};

exports.submitAnswers = async (req, res, next) => {
  try {
    const userId = req.params.userId;
    const answers = req.body.answers;
    if (!Array.isArray(answers)) return res.status(400).json({ message: 'Answers must be array' });

    await CareerAnswer.deleteMany({ user: userId });

    const docs = answers.map(a => ({ user: userId, questionId: a.questionId, questionText: a.questionText, answer: a.answer }));
    await CareerAnswer.insertMany(docs);

    res.json({ message: 'Answers saved' });
  } catch (err) { next(err); }
};

exports.getCareerUsers = async (req, res, next) => {
  try {
    const users = await CareerUser.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (err) { next(err); }
};

exports.getCareerUser = async (req, res, next) => {
  try {
    const user = await CareerUser.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Not found' });
    const answers = await CareerAnswer.find({ user: req.params.id }).sort({ questionId: 1 });
    res.json({ user, answers });
  } catch (err) { next(err); }
};

exports.getCareerPdf = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const user = await CareerUser.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const answers = await CareerAnswer.find({ user: userId }).sort({ questionId: 1 });

    const pdfPath = await pdfService.createCareerPdf(user, answers);
    res.json({ url: pdfPath });
  } catch (err) { next(err); }
};
