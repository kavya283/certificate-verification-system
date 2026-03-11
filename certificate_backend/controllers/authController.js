const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = async (req,res)=>{

try{

const {name,email,password,role} = req.body;

const existingUser = await User.findOne({email});

if(existingUser){
  return res.status(400).json({
    msg:"Email already registered"
  });
}

const hashed = await bcrypt.hash(password,10);

const user = await User.create({
  name,
  email: email.toLowerCase(),
  password: hashed,
  role
});

res.json({
  msg:"Registration successful"
});

}catch(error){

console.log(error);

res.status(500).json({
  msg:"Server error"
});

}

};

exports.login = async(req,res)=>{

try{

const {email,password} = req.body;

const user = await User.findOne({email});

if(!user)
return res.status(400).json({msg:"Invalid credentials"});

const match = await bcrypt.compare(password,user.password);

if(!match)
return res.status(400).json({msg:"Invalid credentials"});

const token = jwt.sign({id:user._id},process.env.JWT_SECRET);

res.cookie("token",token,{
httpOnly:true
});

res.json(user);

}catch(error){
res.status(500).json(error);
}

};
