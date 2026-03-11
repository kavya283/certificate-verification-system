import { Link, useNavigate } from "react-router-dom";
import "../styles/navbar.css";

const Navbar = () => {
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="navbar">
      <h2 className="logo">Certify</h2>

      <div className="nav-links">
        {/* ADMIN NAVBAR */}
        {user && user.role === "admin" && (
          <>
            <Link to="/verify">Verify</Link>
            <Link to="/admin/dashboard">Dashboard</Link>
            <Link to="/admin/upload">Upload</Link>

            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          </>
        )}

        {/* USER NAVBAR */}
        {user && user.role === "user" && (
          <>
            <span className="user-name">Hi, {user.name}</span>

            <Link to="/verify">My Certificates</Link>
            <Link to="/downloads">Download History</Link> {/* NEW LINK */}

            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          </>
        )}

        {/* NOT LOGGED IN */}
        {!user && (
          <>
            <Link to="/">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </div>
  );
};

export default Navbar;
