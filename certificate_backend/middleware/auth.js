const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.authMiddleware = async (req,res,next)=>{
  try{

    const token = req.cookies.token;

    if(!token)
      return res.status(401).json({msg:"Not authorized"});

    const decoded = jwt.verify(token,process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id).select("-password");

    next();

  }catch(error){
    res.status(401).json({msg:"Invalid token"});
  }
};


exports.adminOnly = (req,res,next)=>{

  if(req.user.role !== "admin"){
    return res.status(403).json({msg:"Admin access only"});
  }

  next();
};
