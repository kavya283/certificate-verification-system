const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

const pdfGenerator = async (certificate) => {
  try {
    // Output PDF path
    const filePath = path.join(
      __dirname,
      `../certificates/${certificate.certificateId}.pdf`
    );
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    // Convert images to base64
    const logo = fs.readFileSync(path.join(__dirname, "../assets/logo.png")).toString("base64");
    const signature = fs.readFileSync(path.join(__dirname, "../assets/signature.jpg")).toString("base64");
    const seal = fs.readFileSync(path.join(__dirname, "../assets/seal.jpg")).toString("base64");

    // HTML content
    const html = `
    <html>
    <head>
      <style>
        @page { size: A4; margin: 0; }
        body {
          font-family: Arial, sans-serif;
          margin: 0;
          padding: 0;
          background: #f0f3f8;
        }
        .certificate {
          width: 210mm;
          height: 297mm;
          padding: 40px;
          box-sizing: border-box;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .certificate-inner {
          width: 100%;
          height: 100%;
          background: white;
          border: 12px solid #d4af37;
          padding: 50px;
          box-sizing: border-box;
          position: relative;
          text-align: center;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .logo { width: 120px; margin-bottom: 20px; }
        h1 { color: #1e3a8a; font-size: 48px; margin-bottom: 20px; }
        .name { font-size: 40px; font-weight: bold; margin: 25px 0; }
        .course { font-size: 32px; color: #2563eb; margin-bottom: 20px; }
        .footer {
          display: flex;
          justify-content: space-between;
          margin-top: 60px;
          align-items: center;
        }
        .signature img, .seal img { width: 120px; height: auto; }
        .footer p { margin: 5px 0 0 0; font-size: 14px; }
        .info { font-size: 18px; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="certificate">
        <div class="certificate-inner">
          <img src="data:image/png;base64,${logo}" class="logo"/>
          <div>
            <h1>Certificate of Completion</h1>
            <p class="info">This is to certify that</p>
            <div class="name">${certificate.studentName}</div>
            <p class="info">has successfully completed the course</p>
            <div class="course">${certificate.course}</div>
            <p class="info">Issued by <b>${certificate.organization}</b></p>
            <p class="info">Date: ${new Date(certificate.issueDate).toLocaleDateString()}</p>
            <p class="info">Certificate ID: ${certificate.certificateId}</p>
          </div>
          <div class="footer">
            <div class="signature">
              <img src="data:image/jpeg;base64,${signature}" />
              <p>Authorized Signature</p>
            </div>
            <div class="seal">
              <img src="data:image/jpeg;base64,${seal}" />
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
    `;

    // Launch Puppeteer
    const browser = await puppeteer.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    // Set content with DOMContentLoaded to avoid timeout
    await page.setContent(html, { waitUntil: "domcontentloaded" });

    // Generate PDF
    await page.pdf({
      path: filePath,
      format: "A4",
      printBackground: true,
      margin: { top: 0, bottom: 0, left: 0, right: 0 },
    });

    await browser.close();
    return filePath;

  } catch (err) {
    console.error("Error generating PDF:", err);
    throw err;
  }
};

module.exports = pdfGenerator;
