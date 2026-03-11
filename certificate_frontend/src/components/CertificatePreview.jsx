import "../styles/certificate.css";

const CertificatePreview = ({ certificate }) => {

  if (!certificate) return null;

  return (

    <div className="certificate-page">

      <div className="certificate-wrapper">

        <div className="certificate">

          <div className="certificate-inner">

            {/* LOGO */}
            <img src="/logo.png" alt="logo" className="cert-logo" />

            {/* TITLE */}
            <div className="cert-header">
              <h1>Certificate of Completion</h1>
            </div>

            <p className="cert-subtitle">
              This is to certify that
            </p>

            <h2 className="cert-name">
              {certificate.studentName}
            </h2>

            <p className="cert-text">
              has successfully completed the course
            </p>

            <h3 className="cert-course">
              {certificate.course}
            </h3>

            <p className="cert-org">
              Issued by <b>{certificate.organization}</b>
            </p>

            <p className="cert-date">
              Date: {new Date(certificate.issueDate).toLocaleDateString()}
            </p>

            <p className="cert-id">
              Certificate ID: {certificate.certificateId}
            </p>

            {/* FOOTER */}

            <div className="cert-footer">

              <div className="signature">

                <img src="/signature.jpg" alt="signature" />

                <div className="signature-line"></div>

                <p>Authorized Signature</p>

              </div>

              <div className="seal">

                <img src="/seal.jpg" alt="seal" />

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* DOWNLOAD BUTTON OUTSIDE */}

      <div className="download-section">

        <button
          className="download-btn"
          onClick={() =>
            window.open(
              `http://localhost:5000/api/certificates/download/${certificate.certificateId}`
            )
          }
        >
          Download Certificate
        </button>

      </div>

    </div>

  );

};

export default CertificatePreview;
