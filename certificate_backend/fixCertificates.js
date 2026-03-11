const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Certificate = require("./models/Certificate");
const User = require("./models/User");

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/certificates_db";

mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

const fixCertificates = async () => {
  try {
    const certificates = await Certificate.find({});
    let fixedCount = 0;

    for (const cert of certificates) {
      // Try to find the user by email first
      let user = null;

      if (cert.email) {
        user = await User.findOne({ email: cert.email });
      }

      // Fallback: try to find by studentName
      if (!user && cert.studentName) {
        user = await User.findOne({ name: cert.studentName });
      }

      if (user) {
        cert.userId = user._id;
        await cert.save();
        fixedCount++;
        console.log(`Fixed certificate ${cert.certificateId} → userId ${user._id}`);
      } else {
        console.log(`No matching user found for certificate ${cert.certificateId}`);
      }
    }

    console.log(`✅ Certificates fixed: ${fixedCount}/${certificates.length}`);
    process.exit(0);
  } catch (err) {
    console.error("Error fixing certificates:", err);
    process.exit(1);
  }
};

fixCertificates();
