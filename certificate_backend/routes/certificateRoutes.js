const express = require("express");
const router = express.Router();
const Certificate = require("../models/Certificate");
const User = require("../models/User");
const multer = require("multer");
const XLSX = require("xlsx");
const pdfGenerator = require("../utils/pdfGenerator");
const { authMiddleware } = require("../middleware/auth");

/* ===========================
   MULTER STORAGE
=========================== */
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

/* ===========================
   UPLOAD EXCEL
=========================== */
router.post("/upload", upload.single("file"), async (req, res) => {
  try {

    if (!req.file)
      return res.status(400).json({ message: "No file uploaded" });

    const workbook = XLSX.readFile(req.file.path);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const students = XLSX.utils.sheet_to_json(sheet);

    if (!students.length)
      return res.status(400).json({ message: "Excel file empty" });

    let created = 0;
    let updated = 0;

    for (let student of students) {

      const studentName = (student.name || "").trim();

      if (!studentName) continue;

      /* FIND USER */
      let user = await User.findOne({
        $or: [
          { name: { $regex: `^${studentName}$`, $options: "i" } },
          { email: studentName }
        ]
      });

      /* CREATE USER IF NOT EXISTS */
      if (!user) {

        user = await User.create({
          name: studentName,
          email: `${studentName.toLowerCase()}@demo.com`,
          password: "123456",
          role: "user"
        });

      }

      /* CHECK EXISTING CERTIFICATE */
      const existing = await Certificate.findOne({
        userId: user._id
      });

      if (existing) {

        existing.course = student.course || existing.course;
        existing.organization = student.organization || existing.organization;
        existing.issueDate = student.issueDate ? new Date(student.issueDate) : new Date();

        await existing.save();

        updated++;

      } else {

        await Certificate.create({

          studentName,
          course: student.course || "Unknown Course",
          organization: student.organization || "My Organization",
          issueDate: student.issueDate ? new Date(student.issueDate) : new Date(),

          certificateId: `CERT-${Date.now()}-${Math.floor(Math.random()*1000)}`,

          status: "pending",

          userId: user._id

        });

        created++;

      }

    }

    res.json({
      message: "Upload Successful",
      created,
      updated
    });

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Upload Failed" });

  }
});



/* ===========================
   VERIFY CERTIFICATE
=========================== */
router.get("/verify/:id", async (req, res) => {
  try {

    const certificate = await Certificate.findOne({
      certificateId: req.params.id
    });

    if (!certificate)
      return res.status(404).json({ message: "Certificate not found" });

    res.json(certificate);

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Server Error" });

  }
});


/* ===========================
   VERIFY / REJECT
=========================== */
router.post("/verify/:id", async (req, res) => {
  try {

    const { action } = req.body;

    const certificate = await Certificate.findOne({
      certificateId: req.params.id
    });

    if (!certificate)
      return res.status(404).json({ message: "Certificate not found" });

    certificate.status = action;

    await certificate.save();

    res.json({
      message: `Certificate ${action}`,
      certificate
    });

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Server Error" });

  }
});


/* ===========================
   DOWNLOAD PDF
=========================== */
router.get("/download/:id", async (req, res) => {
  try {
    const certificate = await Certificate.findOne({
      certificateId: req.params.id
    });

    if (!certificate)
      return res.status(404).json({ message: "Certificate not found" });

    const filePath = await pdfGenerator(certificate);

    // Record download if user is logged in
    // Assuming you have authMiddleware and req.user
    if (req.user) {
      certificate.downloadHistory = certificate.downloadHistory || [];
      certificate.downloadHistory.push({
        userId: req.user._id,
        downloadedAt: new Date()
      });
      await certificate.save();
    }

    res.download(filePath);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});


/* ===========================
   DASHBOARD
=========================== */
router.get("/dashboard", async (req, res) => {

  const total = await Certificate.countDocuments();
  const verified = await Certificate.countDocuments({ status: "verified" });
  const pending = await Certificate.countDocuments({ status: "pending" });
  const rejected = await Certificate.countDocuments({ status: "rejected" });

  res.json({ total, verified, pending, rejected });

});


/* ===========================
   RECENT CERTIFICATES
=========================== */
router.get("/", async (req, res) => {

  const certificates = await Certificate.find()
    .sort({ issueDate: -1 })
    .limit(10);

  res.json(certificates);

});
/* ===========================
   ALL CERTIFICATES (ADMIN)
=========================== */
router.get("/all", async (req, res) => {
  try {

    const certificates = await Certificate.find()
      .populate("userId", "name email")
      .sort({ issueDate: -1 });

    res.json(certificates);

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Server Error" });

  }
});

/* ===========================
   USER CERTIFICATES
=========================== */
router.get("/my-certificates/:userId", async (req, res) => {

  const certificates = await Certificate.find({
    userId: req.params.userId
  });

  res.json(certificates);

});

router.get("/downloads", authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;

    const certificates = await Certificate.find({
      "downloadHistory.userId": userId
    });

    const downloads = [];

    certificates.forEach(cert => {
      cert.downloadHistory.forEach(hist => {
        if (hist.userId.toString() === userId.toString()) {
          downloads.push({
            certificateId: cert.certificateId,
            course: cert.course,
            downloadedAt: hist.downloadedAt
          });
        }
      });
    });

    // Sort by latest download first
    downloads.sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt));

    res.json(downloads);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
