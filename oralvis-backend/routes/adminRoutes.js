// routes/adminRoutes.js
const express = require("express");
const Submission = require("../models/Submission");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const generatePDF = require("../utils/pdfGenerator");
const s3 = require("../config/s3");
const multerS3 = require("multer-s3");

const isS3 = process.env.USE_S3 === "true";

// Multer setup
let upload;
if (isS3) {
  upload = multer({
    storage: multerS3({
      s3: s3,
      bucket: process.env.AWS_BUCKET_NAME,
      acl: "public-read",
      metadata: (req, file, cb) => cb(null, { fieldName: file.fieldname }),
      key: (req, file, cb) => cb(null, Date.now().toString() + "-" + file.originalname),
    }),
  });
} else {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
  });
  upload = multer({ storage });
}

// Save annotation
router.post(
  "/annotate/:id",
  protect(["admin"]),
  upload.single("annotatedImage"),
  async (req, res) => {
    try {
      const { section, annotationJson } = req.body;
      if (!["upper", "front", "lower"].includes(section)) {
        return res.status(400).json({ message: "Invalid annotation section" });
      }

      let parsedAnnotation;
      try {
        parsedAnnotation = annotationJson ? JSON.parse(annotationJson) : {};
      } catch {
        return res.status(400).json({ message: "Invalid annotation data" });
      }

      const submission = await Submission.findById(req.params.id);
      if (!submission) return res.status(404).json({ message: "Submission not found" });

      submission.annotationJson = submission.annotationJson || {};
      submission.annotationJson[section] = parsedAnnotation;
      submission.markModified("annotationJson");

      // Handle file -> save full URL if provided
      if (req.file) {
        let imagePath;
        if (isS3) {
          imagePath = req.file.location;
        } else {
          const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
          imagePath = `${baseUrl}/${req.file.path.replace(/\\/g, "/")}`;
        }

        if (section === "upper") submission.upperAnnotatedUrl = imagePath;
        if (section === "front") submission.frontAnnotatedUrl = imagePath;
        if (section === "lower") submission.lowerAnnotatedUrl = imagePath;
      }

      submission.status = "annotated";
      await submission.save();

      res.json(submission);
    } catch (error) {
      console.error("❌ Annotate error:", error);
      return res.status(500).json({ message: "Error saving annotation" });
    }
  }
);

// Get all submissions (admin)
router.get("/submissions", protect(["admin"]), async (req, res) => {
  try {
    const submissions = await Submission.find().populate("patient", "name email phone");
    res.json(submissions);
  } catch (error) {
    console.error("❌ Fetch submissions error:", error);
    res.status(500).json({ message: "Error fetching submissions" });
  }
});

router.patch("/submission/:id/priority", protect(["admin"]), async (req, res) => {
  const { priority } = req.body;
  if (!["low", "normal", "high"].includes(priority)) {
    return res.status(400).json({ message: "Invalid case priority" });
  }

  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) return res.status(404).json({ message: "Submission not found" });

    submission.priority = priority;
    await submission.save();
    res.json({ _id: submission._id, priority: submission.priority });
  } catch (error) {
    console.error("❌ Update case priority error:", error);
    res.status(500).json({ message: "Error updating case priority" });
  }
});

// Get single submission (admin)
router.get("/submission/:id", protect(["admin"]), async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id).populate("patient", "name email phone");
    if (!submission) return res.status(404).json({ message: "Submission not found" });
    res.json(submission);
  } catch (error) {
    console.error("❌ Fetch submission error:", error);
    res.status(500).json({ message: "Error fetching submission" });
  }
});

// Generate PDF (uploads to S3 if configured)
router.post("/generate-pdf/:id", protect(["admin"]), async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id).populate("patient");
    if (!submission) return res.status(404).json({ message: "Submission not found" });

    const pdfUrl = await generatePDF(submission);

    // Ensure absolute URL stored in DB
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
    const finalPdfUrl = pdfUrl && pdfUrl.toString().startsWith("http") ? pdfUrl : `${baseUrl}/${pdfUrl.replace(/\\/g, "/")}`;

    submission.pdfUrl = finalPdfUrl;
    submission.status = "reported";
    await submission.save();

    console.log("✅ PDF generated for submission:", submission._id, "pdfUrl:", finalPdfUrl);
    res.json({ message: "PDF generated", pdfUrl: finalPdfUrl });
  } catch (error) {
    console.error("❌ PDF generation error:", error);
    res.status(500).json({ message: "Error generating PDF", error: error.message || error });
  }
});

module.exports = router;
