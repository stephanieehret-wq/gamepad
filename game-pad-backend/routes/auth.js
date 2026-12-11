const express = require("express");
const uid2 = require("uid2");
const SHA256 = require("crypto-js/sha256");
const encBase64 = require("crypto-js/enc-base64");

const User = require("../models/User");

const router = express.Router();

router.post("/auth/signup", async (req, res) => {
  try {
    const email = req.body.email;
    const username = req.body.username;
    const password = req.body.password;

    if (!email || !username || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      return res.status(409).json({ message: "This email is already used" });
    }

    const salt = uid2(24);
    const token = uid2(32);
    const hash = SHA256(password + salt).toString(encBase64);

    const user = new User({
      email: email,
      username: username,
      token: token,
      hash: hash,
      salt: salt,
      gamescollection: [],
    });

    await user.save();

    return res.status(201).json({
      message: "Signup successful",
      _id: user._id,
      token: user.token,
      username: user.username,
      email: user.email,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const email = req.body.email;
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const newHash = SHA256(password + user.salt).toString(encBase64);

    if (newHash === user.hash) {
      return res.status(200).json({
        _id: user._id,
        token: user.token,
        username: user.username,
        email: user.email,
        gamescollection: user.gamescollection,
      });
    } else {
      return res
        .status(401)
        .json({ message: "Email ou mot de passe incorrect." });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
