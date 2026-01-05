import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken.js";

const register = async (req, res) => {
  const { name, email, password } = req.body;

  // Check if user already exists
  const userExists = await prisma.user.findUnique({
    where: { email: email },
  });

  if (userExists) {
    return res
      .status(400)
      .json({ error: "User already exists with this email" });
  }

  // Hash Password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create User
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
    },
  });
  // generate jwt token for authorization 
const token = generateToken(user.id, res)

  return res.status(201).json({
  success: true,
  data:{
    user:{
      id: user.id,
      name:name,
      emai:email
    },
    token: token
  }
});

};
// console.log(token)

// login 

// const login = async(req, res)=>{
// const {email, password} = req.body


// // Check if user already exists
//   const user = await prisma.user.findUnique({
//     where: { email: email },
//   });

//     if (!user) {
//     return res
//       .status(401)
//       .json({ error: "invalid email and password" });
//   }

//   // verify password before returning 

//   const ispasswordValid = await bcrypt.compare(password, user.password)

//   if (!ispasswordValid){
//     return res.status(401).json({error: "invalid email or password"})
//   }

// return res.status(201).json({
//   success: true,
//   message: "welcome back",
//   data:{
//     user:{
//       id: user.id,
//       // name:name,
//       emai:email
//     }
//   }
// });
// }

const login = async (req, res) => {
  try {
    const email = req.body.email.toLowerCase();
    const { password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        error: "invalid email or password",
      });
    }

      // this is to check if the password is correct comparing it to the hashedPassword
      
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        error: "invalid email or password",
      });
    }

      // we want to generate a jwt token (json web token used for authentication and autorization)
const token = generateToken(user.id, res)
    return res.status(200).json({
      success: true,
      message: "welcome back",
      data: {
        user: {
          id: user.id,
          email: user.email,
        },
        token: token
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "server error",
    });
  }
};


const logout = async (req, res)=>{
  res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0)
  })
  res.status(200).json(
    {
      status:"success",
      message:"Logged Out successfully"
    }
  )
}
export { register, login, logout };
