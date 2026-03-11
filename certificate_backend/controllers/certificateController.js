const Certificate = require("../models/Certificate");
const parseExcel = require("../utils/excelParser");
const pdfGenerator = require("../utils/pdfGenerator");


/* ===============================
   Upload Excel & Store Certificates
================================ */

exports.uploadExcel = async (req, res) => {

  try {

    if (!req.file) {
      return res.status(400).json({
        msg: "Please upload an Excel file"
      });
    }

    const data = parseExcel(req.file.path);

    const certificates = data.map(item => ({
      studentName: item.studentName,
      course: item.course,
      organization: item.organization,
      issueDate: item.issueDate,
      certificateId: item.certificateId
    }));

    await Certificate.insertMany(certificates);

    res.json({
      msg: "Certificates uploaded successfully",
      total: certificates.length
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      msg: "Server Error"
    });

  }

};


/* ===============================
   Search Certificate (User Side)
================================ */

exports.searchCertificate = async (req, res) => {

  try {

    const certificate = await Certificate.findOne({
      certificateId: req.params.id
    });

    if (!certificate) {
      return res.status(404).json({
        msg: "Certificate Not Found"
      });
    }

    res.json(certificate);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      msg: "Server Error"
    });

  }

};


/* ===============================
   Public Verify Certificate
================================ */

exports.verifyCertificate = async (req, res) => {

  try {

    const certificate = await Certificate.findOne({
      certificateId: req.params.id
    });

    if (!certificate) {
      return res.status(404).json({
        msg: "Invalid Certificate"
      });
    }

    res.json(certificate);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      msg: "Server Error"
    });

  }

};


/* ===============================
   Download Certificate PDF
================================ */

exports.downloadCertificate = async (req, res) => {

  try {

    const certificate = await Certificate.findOne({
      certificateId: req.params.id
    });

    if (!certificate) {
      return res.status(404).json({
        msg: "Certificate Not Found"
      });
    }

    const filePath = await pdfGenerator(certificate);

    res.download(filePath);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      msg: "Server Error"
    });

  }

};
