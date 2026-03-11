import { useEffect, useState } from "react";
import axios from "../api/axios";
import "../styles/dashboard.css";
import Navbar from "../components/Navbar";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const Dashboard = () => {
  const [certificates, setCertificates] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    verified: 0,
    pending: 0,
    rejected: 0,
  });

  // Fetch dashboard data
  const fetchData = async () => {
    try {
      // Fetch statistics
      const statRes = await axios.get("/certificates/dashboard");
      setStats(statRes.data);

      // Fetch recent certificates
      const certRes = await axios.get("/certificates");
      setCertificates(certRes.data);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    }
  };

  useEffect(() => {
    fetchData();

    // Optional: Auto-refresh every 30s
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const renderStatus = (cert) => {
    if (cert.status === "verified") return <span className="status verified">Verified</span>;
    if (cert.status === "pending") return <span className="status pending">Pending</span>;
    if (cert.status === "rejected") return <span className="status rejected">Rejected</span>;
    return <span className="status unknown">Unknown</span>;
  };

  const chartData = [
    { name: "Verified", value: stats.verified, color: "#16a34a" },
    { name: "Pending", value: stats.pending, color: "#f59e0b" },
    { name: "Rejected", value: stats.rejected, color: "#dc2626" },
  ];

  return (
    <div>
      <Navbar />

      <div className="dashboard">
        {/* Header */}
        <div className="dashboard-header">
          <h1>Certification Dashboard</h1>
          <p className="dashboard-subtitle">
            Overview of certificate verification system
          </p>
        </div>

        {/* Statistic Cards */}
        <div className="cards">
          <div className="card blue">
            <div className="card-icon">📜</div>
            <h3>Total Certificates</h3>
            <p>{stats.total}</p>
          </div>
          <div className="card green">
            <div className="card-icon">✅</div>
            <h3>Verified</h3>
            <p>{stats.verified}</p>
          </div>
          <div className="card orange">
            <div className="card-icon">⏳</div>
            <h3>Pending</h3>
            <p>{stats.pending}</p>
          </div>
          <div className="card red">
            <div className="card-icon">❌</div>
            <h3>Rejected</h3>
            <p>{stats.rejected}</p>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="chart-container">
          <h3>Certificate Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={(entry) => entry.name}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Certificates Table */}
        <div className="table-container">
          <h3>Recent Certificates</h3>
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Course</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {certificates.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center" }}>
                    No certificates found
                  </td>
                </tr>
              ) : (
                certificates
                  .sort(
                    (a, b) =>
                      new Date(b.issueDate).getTime() -
                      new Date(a.issueDate).getTime()
                  )
                  .slice(0, 5)
                  .map((cert) => (
                    <tr key={cert._id}>
                      <td>{cert.studentName}</td>
                      <td>{cert.course}</td>
                      <td>
                        {cert.issueDate
                          ? new Date(cert.issueDate).toLocaleDateString()
                            : "-"}
                      </td>
                      <td>{renderStatus(cert)}</td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
