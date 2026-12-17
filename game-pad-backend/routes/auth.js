const express = require("express");
const fileUpload = require("express-fileupload");
const cloudinary = require("cloudinary").v2;
const uid2 = require("uid2");
const SHA256 = require("crypto-js/sha256");
const encBase64 = require("crypto-js/enc-base64");

const User = require("../models/User");

const router = express.Router();

// Convertit un fichier envoyé en mémoire en chaîne base64 pour l'envoyer sur Cloudinary
const convertToBase64 = (file) => {
  return `data:${file.mimetype};base64,${file.data.toString("base64")}`;
};

// Route d'inscription : crée un compte avec mot de passe salé/hashé, token et avatar optionnel
router.post("/auth/signup", fileUpload(), async (req, res) => {
  try {
    const email = req.body.email;
    const username = req.body.username;
    const password = req.body.password;
    let avatar = "";

    // Si un fichier avatar est envoyé, on l'héberge sur Cloudinary et on récupère l'URL sécurisée
    if (req.files && req.files.avatar) {
      const uploadResult = await cloudinary.uploader.upload(
        convertToBase64(req.files.avatar),
      );
      if (uploadResult && uploadResult.secure_url) {
        avatar = uploadResult.secure_url;
      }
    } else if (req.body.avatar) {
      avatar = req.body.avatar;
    }

    // Vérifie que les champs obligatoires sont bien renseignés
    if (!email || !username || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // Vérifie qu'aucun compte n'existe déjà avec cet email
    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      return res.status(409).json({ message: "This email is already used" });
    }

    // Génère un salt, un token d'authentification et le hash du mot de passe
    const salt = uid2(24);
    const token = uid2(32);
    const hash = SHA256(password + salt).toString(encBase64);

    // Crée et sauvegarde le nouvel utilisateur en base de données
    const user = new User({
      email: email,
      username: username,
      avatar: avatar,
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
      avatar: user.avatar,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Route de connexion : vérifie l'email et le hash du mot de passe puis renvoie les infos utilisateur
router.post("/auth/login", async (req, res) => {
  try {
    const email = req.body.email;
    const password = req.body.password;

    // Vérifie que l'email et le mot de passe sont fournis
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // Recherche l'utilisateur correspondant à l'email
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Recalcule le hash à partir du mot de passe saisi et du salt stocké en base
    const newHash = SHA256(password + user.salt).toString(encBase64);

    // Compare le hash calculé avec celui enregistré
    if (newHash === user.hash) {
      let avatar = "";
      if (user.avatar) {
        avatar = user.avatar;
      }

      return res.status(200).json({
        _id: user._id,
        token: user.token,
        username: user.username,
        email: user.email,
        avatar: avatar,
        gamescollection: user.gamescollection,
      });
    } else {
      return res.status(401).json({ message: "Invalid email or password." });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
