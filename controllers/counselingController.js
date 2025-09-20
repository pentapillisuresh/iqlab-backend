import CounselingResponse from "../models/CounselingResponse.js";
import questions from "../questions.js"; // static 90 questions file
import PDFDocument from "pdfkit";

// User submits answers
export const submitCounseling = async (req, res) => {
  try {
    const { userId, answers } = req.body;
    const response = new CounselingResponse({ userId, answers });
    await response.save();
    res.json({ success: true, message: "Answers submitted successfully", data: response });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin fetch all responses
export const getAllResponses = async (req, res) => {
  try {
    const responses = await CounselingResponse.find();
    res.json({ success: true, data: responses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin download PDF with Q + A
export const getResponsePDF = async (req, res) => {
  try {
    const response = await CounselingResponse.findById(req.params.id);
    if (!response) return res.status(404).json({ success: false, message: "Not found" });

    const doc = new PDFDocument();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=response-${response._id}.pdf`);
    doc.pipe(res);

    doc.fontSize(16).text("Career Counseling Report", { align: "center" });
    doc.moveDown();

    response.answers.forEach((a) => {
      const q = questions.find(q => q.id === a.questionId);
      doc.fontSize(12).text(`${a.questionId}. ${q?.question || "Unknown Question"}`);
      doc.fontSize(12).text(`Answer: ${a.answer}`);
      doc.moveDown();
    });

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
