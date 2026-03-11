import { useState } from "react";
import Navbar from "../components/Navbar";
import axios from "../api/axios";
import "../styles/upload.css";

const UploadStudents = ({ onUpload }) => {

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [createdCount, setCreatedCount] = useState(0);
  const [updatedCount, setUpdatedCount] = useState(0);

  const upload = async (e) => {

    const file = e.target.files[0];

    if (!file) {
      setMessage("Please select an Excel file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {

      setLoading(true);
      setMessage("");
      setCreatedCount(0);
      setUpdatedCount(0);

      const res = await axios.post("/certificates/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      setMessage("✅ Upload Successful");

      setCreatedCount(res.data.created || 0);
      setUpdatedCount(res.data.updated || 0);

      if (onUpload) onUpload();

    } catch (err) {

      console.error(err);
      setMessage("❌ Upload failed. Please try again.");

    } finally {

      setLoading(false);

    }
  };

  return (

    <div>

      <Navbar />

      <div className="upload-page">

        <div className="upload-card">

          <h2>Upload Certificates</h2>

          <p className="upload-subtitle">
            Upload an Excel file containing student certificate details
          </p>

          <label className="upload-box">

            <input type="file" accept=".xlsx,.xls" onChange={upload} />

            <div className="upload-content">

              <span className="upload-icon">📂</span>

              <p>{loading ? "Uploading..." : "Click to select Excel file"}</p>

              <span className="upload-format">
                Supported: .xlsx , .xls
              </span>

            </div>

          </label>

          {message && <p className="upload-message">{message}</p>}

          {(createdCount > 0 || updatedCount > 0) && (

            <div className="upload-result">

              <h4>Upload Summary</h4>

              <p>🆕 Created Certificates: {createdCount}</p>

              <p>🔄 Updated Certificates: {updatedCount}</p>

            </div>

          )}

        </div>

      </div>

    </div>

  );
};

export default UploadStudents;
