import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axios";
import "../styles/register.css";

const Register = () => {

  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [role,setRole] = useState("user");
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");

  const navigate = useNavigate();

  const register = async (e) => {

    e.preventDefault();

    try{

      const res = await axios.post("/auth/register",{
        name,
        email,
        password,
        role
      });

      setMessage(res.data.msg || "Registration successful!");

      setTimeout(()=>{
        navigate("/");
      },1500);

    }catch(error){

      setError(
        error.response?.data?.msg ||
        "Registration failed"
      );

    }

  };

  return(

    <div className="register-page">

      <form className="register-box" onSubmit={register}>

        <h2>Create Account</h2>

        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}

        <input
          type="text"
          placeholder="Full Name"
          required
          onChange={(e)=>setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Enter Email"
          required
          onChange={(e)=>setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Enter Password"
          required
          onChange={(e)=>setPassword(e.target.value)}
        />

        <select onChange={(e)=>setRole(e.target.value)}>

          <option value="user">User</option>
          <option value="admin">Admin</option>

        </select>

        <button type="submit">Register</button>

        <p className="login-link">
          Already have an account?
          <span onClick={()=>navigate("/")}> Login</span>
        </p>

      </form>

    </div>

  );

};

export default Register;
