import User from "../models/User.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export const login = async (req, res) => {

  const {
    username,
    password
  } = req.body;

  const user =
    await User.findOne({
      username,
      password
    });

  if (!user)
    return res.status(401)
      .json({
        message: "Invalid login"
      });

  const token =
    jwt.sign(

      {
        id: user._id,
        username: user.username,
        role: user.role
      },

      process.env.JWT_SECRET,

      {
        expiresIn:
          process.env.JWT_EXPIRES
      }

    );

  res.json({

    token,

    user: {

      username:
        user.username,

      role:
        user.role

    }

  });

};
