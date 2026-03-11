import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";

import Dashboard from "./pages/Dashboard";
import UploadStudents from "./pages/UploadStudents";

import CertificateSearch from "./pages/CertificateSearch";
import PublicVerify from "./pages/PublicVerify";


/* simple auth check */

const ProtectedRoute = ({ children }) => {

  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    return <Navigate to="/login" />;
  }

  return children;
};

function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* AUTH */}

        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* USER SIDE */}

        <Route path="/verify" element={<CertificateSearch />} />
        <Route path="/public-verify/:id" element={<PublicVerify />} />

        {/* ADMIN */}

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/upload"
          element={
            <ProtectedRoute>
              <UploadStudents />
            </ProtectedRoute>
          }
        />

        {/* FALLBACK */}

        <Route path="*" element={<Navigate to="/login" />} />

      </Routes>

    </BrowserRouter>

  );

}

export default App;
