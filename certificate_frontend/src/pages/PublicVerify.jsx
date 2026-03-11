import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "../api/axios";

import "../styles/certificate.css";

const PublicVerify = () => {

  const { id } = useParams();

  const [certificate, setCertificate] = useState(null);

  const [loading, setLoading] = useState(true);

 useEffect(() => {

  if (!id) return;

  const fetchData = async () => {

    try {

      const res = await axios.get(`/certificates/verify/${id}`);

      setCertificate(res.data);

    } catch (error) {

      console.log(error);

    }

    setLoading(false);

  };

  fetchData();

}, [id]);


  if (loading) {
    return <h2 style={{textAlign:"center"}}>Loading Certificate...</h2>;
  }

  if (!certificate) {
    return <h2 style={{textAlign:"center"}}>❌ Certificate Not Found</h2>;
  }

  return (

    <div className="certificate-wrapper">

      <div className="certificate">

        <div className="certificate-inner">

          {/* LOGO */}

          <img src="/logo.png" alt="logo" className="cert-logo" />

          {/* TITLE */}

          <div className="cert-header">
            <h1>Certificate of Completion</h1>
          </div>

          {/* TEXT */}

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
            Date: {certificate.date}
          </p>

          <p className="cert-id">
            Certificate ID: {certificate.certificateId}
          </p>

          {/* FOOTER */}

          <div className="cert-footer">

            {/* SIGNATURE */}

            <div className="signature">

              <img src="/signature.png" alt="signature" />

              <div className="signature-line"></div>

              <p>Authorized Signature</p>

            </div>

            {/* SEAL */}

            <div className="seal">

              <img src="/seal.png" alt="seal" />

            </div>

          </div>

        </div>

      </div>

    </div>

  );

};

export default PublicVerify;
