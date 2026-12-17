const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");
const cloudinary = require("cloudinary").v2;

// Charge les variables d'environnement depuis le fichier .env
dotenv.config();

// Configure Cloudinary pour l'hébergement des images (avatars)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const app = express();

// Autorise les requêtes cross-origin (frontend -> backend) et parse le JSON entrant
app.use(cors());
app.use(express.json());

// Connexion à la base de données MongoDB
mongoose.connect(process.env.MONGODB_URI);
// Importation des différents routeurs de l'application
const gamesRoutes = require("./routes/games");
const authRoutes = require("./routes/auth");
const collectionRoutes = require("./routes/collection");
const reviewsRoutes = require("./routes/reviews");

// Route d'accueil de vérification de l'API
app.get("/", (req, res) => {
  res.json({ message: "Hello" });
});

// Enregistrement des routes métier
app.use(gamesRoutes);
app.use(authRoutes);
app.use(collectionRoutes);
app.use(reviewsRoutes);

// Gestion des routes inconnues (404)
app.all(/.*/, (req, res) => {
  res.status(404).json({ message: "Cette route n'existe pas." });
});

// Démarrage du serveur sur le port configuré ou 3000 par défaut
app.listen(process.env.PORT || 3000, () => {
  console.log("Server has started");
});
