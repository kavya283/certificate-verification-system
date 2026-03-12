import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axios";
import "../styles/login.css";

const Login = () => {

  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [showPassword,setShowPassword] = useState(false);

  const navigate = useNavigate();

  const login = async (e)=>{

    e.preventDefault();

    try{

      const res = await axios.post("/auth/login",{email,password});

      // store token
      localStorage.setItem("token",res.data.token);

      // store user object
      localStorage.setItem(
        "user",
        JSON.stringify({
           _id: res.data._id,
          name: res.data.name,
          role: res.data.role
        })
      );

      // redirect based on role
      if(res.data.role === "admin"){
        navigate("/admin/dashboard");
      }else{
        navigate("/verify");
      }

    }catch{

      setError("Invalid Email or Password");

    }

  };

  return(

    <div className="login-page">

      <form className="login-box" onSubmit={login}>

        <h2>Certificate Verification System</h2>

        {error && <p className="error">{error}</p>}

        <input
          type="email"
          placeholder="Enter Email"
          required
          onChange={(e)=>setEmail(e.target.value)}
        />

        <div className="password-field">

          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter Password"
            required
            onChange={(e)=>setPassword(e.target.value)}
          />

          <span
            className="toggle-password"
            onClick={()=>setShowPassword(!showPassword)}
          >
            {showPassword ? "🙈" : "👁"}
          </span>

        </div>

        <button type="submit">Login</button>

        <p className="register-text">
          Don't have an account?
          <span onClick={()=>navigate("/register")}>
            Register
          </span>
        </p>

      </form>

    </div>

  );

};

export default Login;
