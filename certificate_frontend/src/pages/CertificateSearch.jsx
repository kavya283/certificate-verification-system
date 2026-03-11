import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import axios from "../api/axios";
import CertificatePreview from "../components/CertificatePreview";
import "../styles/verify.css";

const CertificateSearch = () => {
  const [certificate, setCertificate] = useState(null);
  const [recentCertificates, setRecentCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [searchText, setSearchText] = useState("");

  // Fetch recent certificates
  const fetchRecentCertificates = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      if (!user) {
        setMessage("Please log in to view certificates.");
        return;
      }

      let res;
      if (user?.role === "admin") {
        res = await axios.get("/certificates");
      } else {
        if (!user._id) {
          setMessage("User ID not found. Please log in again.");
          return;
        }
        res = await axios.get(`/certificates/my-certificates/${user._id}`);
      }

      setRecentCertificates(res.data);
    } catch (err) {
      console.error(err);
      setMessage(`Error fetching certificates: ${err.response?.data?.message || err.message}`);
    }
  };

  useEffect(() => {
    fetchRecentCertificates();
  }, []);

  // Search certificate by ID
  const searchCertificate = async (id) => {
    if (!id) return;
    try {
      setLoading(true);
      setMessage("");
      const res = await axios.get(`/certificates/verify/${id}`);
      setCertificate(res.data);
    } catch (err) {
      setMessage(`❌ ${err.response?.data?.message || "Certificate not found"}`);
      setCertificate(null);
    } finally {
      setLoading(false);
    }
  };

  // Verify or reject certificate
  const verifyCertificate = async (action) => {
    if (!certificate) return;
    try {
      setLoading(true);
      await axios.post(`/certificates/verify/${certificate.certificateId}`, { action });
      setCertificate({ ...certificate, status: action });
      setMessage(`✅ Certificate marked as ${action}`);
      fetchRecentCertificates(); // refresh list
    } catch (err) {
      console.error("Verification failed:", err);
      setMessage(`❌ Verification failed: ${err.response?.data?.message || "Server error"}`);
    } finally {
      setLoading(false);
    }
  };

  const userRole = JSON.parse(localStorage.getItem("user"))?.role;

  return (
    <div>
      <Navbar />
      <div className="verify-page">

        <div className="verify-card">
          <h2>Verify Certificate</h2>
          <p className="subtitle">Select a certificate to check authenticity or verify</p>
          {message && <p className="error-msg">{message}</p>}
        </div>

        <div className="search-bar">
          <input
            type="text"
            placeholder="Enter Certificate ID"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <button onClick={() => searchCertificate(searchText)}>
            Search ID
          </button>
        </div>

        {/* Recent Certificates */}
        <div className="recent-certificates">
          <h3>{userRole === "admin" ? "Recent Certificates" : "My Certificates"}</h3>

          {recentCertificates.length === 0 ? (
            <p>No certificates uploaded yet.</p>
          ) : (
            <ul>
              {recentCertificates.map((cert) => (
                <li key={cert.certificateId}>
                  <span>{cert.studentName} - {cert.course}</span>
                  <button onClick={() => searchCertificate(cert.certificateId)}>
                    View
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Selected Certificate */}
        {certificate && (
          <div className="certificate-result">
            <CertificatePreview certificate={certificate} />
            <div className="verify-actions">
              {certificate.status === "pending" ? (
                <>
                  <button className="btn-verified" onClick={() => verifyCertificate("verified")}>
                    ✅ Mark Verified
                  </button>
                  <button className="btn-rejected" onClick={() => verifyCertificate("rejected")}>
                    ❌ Mark Rejected
                  </button>
                </>
              ) : (
                <span className={`status ${certificate.status}`}>
                  Status: {certificate.status}
                </span>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default CertificateSearch;
