import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import axios from "../api/axios";
import CertificatePreview from "../components/CertificatePreview";
import "../styles/verify.css";

const CertificateSearch = () => {

  const [certificate, setCertificate] = useState(null);
  const [recentCertificates, setRecentCertificates] = useState([]);
  const [message, setMessage] = useState("");
  const [searchText, setSearchText] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?._id;

  /* ===========================
     FETCH CERTIFICATES
  =========================== */

  const fetchRecentCertificates = async () => {

    if (!userId) {
      setMessage("Please login again.");
      return;
    }

    try {

      let res;

      if (user.role === "admin") {
        res = await axios.get("/certificates/all");
      } else {
        res = await axios.get(`/certificates/my-certificates/${userId}`);
      }

      setRecentCertificates(res.data);

    } catch (err) {

      console.error(err);
      setMessage("Failed to fetch certificates");

    }

  };

  useEffect(() => {
    fetchRecentCertificates();
  }, []);

  /* ===========================
     SEARCH CERTIFICATE
  =========================== */

  const searchCertificate = async (id) => {

    if (!id) return;

    try {

      const res = await axios.get(`/certificates/verify/${id}`);

      setCertificate(res.data);
      setMessage("");

    } catch (err) {

      setCertificate(null);
      setMessage("Certificate not found");

    }

  };

  /* ===========================
     COPY CERTIFICATE ID
  =========================== */

  const copyToClipboard = (id) => {

    navigator.clipboard.writeText(id);
    setMessage("Certificate ID copied");

  };

  /* ===========================
     VERIFY / REJECT CERTIFICATE
  =========================== */

  const updateCertificateStatus = async (id, action) => {

    try {

      const res = await axios.post(`/certificates/verify/${id}`, {
        action: action
      });

      setMessage(res.data.message);

      fetchRecentCertificates();

      if (certificate && certificate.certificateId === id) {
        setCertificate(res.data.certificate);
      }

    } catch (err) {

      console.error(err);
      setMessage("Failed to update certificate status");

    }

  };

  return (

    <div>

      <Navbar />

      <div className="verify-page">

        {/* ===========================
            HEADER
        =========================== */}

        <div className="verify-card">

          <h2>Verify Certificate</h2>

          <p className="subtitle">
            Search or select your certificate
          </p>

          {message && <p className="error-msg">{message}</p>}

        </div>


        {/* ===========================
            SEARCH BAR
        =========================== */}

        <div className="search-bar">

          <input
            type="text"
            placeholder="Enter Certificate ID"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />

          <button onClick={() => searchCertificate(searchText)}>
            Search
          </button>

        </div>


        {/* ===========================
            CERTIFICATE LIST
        =========================== */}

        <div className="recent-certificates">

          <h3>
            {user?.role === "admin"
              ? "All Certificates"
              : "My Certificates"}
          </h3>

          {recentCertificates.length === 0 ? (

            <p>No certificates available.</p>

          ) : (

            <ul>

              {recentCertificates.map((cert) => (

                <li key={cert.certificateId} className="certificate-item">

                  <div>

                    <strong>{cert.studentName}</strong> - {cert.course}

                    {/* STATUS */}
                    <p className={`status ${cert.status}`}>
                      Status: {cert.status}
                    </p>

                    {/* CERT ID */}
                    <p className="cert-id">

                      Certificate ID: {cert.certificateId}

                      <button
                        className="copy-btn"
                        onClick={() => copyToClipboard(cert.certificateId)}
                      >
                        Copy
                      </button>

                    </p>

                  </div>


                  {/* ===========================
                      ACTION BUTTONS
                  =========================== */}

                  <div className="cert-actions">

                    <button
                      className="view-btn"
                      onClick={() => {

                        setSearchText(cert.certificateId);
                        searchCertificate(cert.certificateId);

                      }}
                    >
                      View
                    </button>

                    {user?.role === "admin" && (

                      <>

                        <button
                          className="verify-btn"
                          onClick={() =>
                            updateCertificateStatus(
                              cert.certificateId,
                              "verified"
                            )
                          }
                        >
                          Verify
                        </button>

                        <button
                          className="reject-btn"
                          onClick={() =>
                            updateCertificateStatus(
                              cert.certificateId,
                              "rejected"
                            )
                          }
                        >
                          Reject
                        </button>

                      </>

                    )}

                  </div>

                </li>

              ))}

            </ul>

          )}

        </div>


        {/* ===========================
            CERTIFICATE PREVIEW
        =========================== */}

        {certificate && (

          <div className="certificate-result">

            <CertificatePreview certificate={certificate} />

          </div>

        )}

      </div>

    </div>

  );

};

export default CertificateSearch;
