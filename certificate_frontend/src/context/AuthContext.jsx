import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({children})=>{
  const [user,setUser] = useState(null);
  const [loading,setLoading] = useState(true);

  useEffect(()=>{
    const checkUser = async ()=>{
      try{
        const res = await api.get("/auth/me");
        setUser(res.data.user);
      }catch{
        setUser(null);
      }finally{
        setLoading(false);
      }
    };
    checkUser();
  },[]);

  return(
    <AuthContext.Provider value={{user,setUser,loading}}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = ()=>useContext(AuthContext);
