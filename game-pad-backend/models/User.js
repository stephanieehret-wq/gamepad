const mongoose = require("mongoose");

// Schéma représentant un compte utilisateur dans GamePad
const userSchema = new mongoose.Schema({
  // Pseudo public et adresse email unique utilisée pour la connexion
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  // URL de l'avatar (ex. hébergé sur Cloudinary)
  avatar: String,
  // Jeton d'authentification et éléments de sécurisation du mot de passe
  token: String,
  hash: String,
  salt: String,
  // Liste des identifiants RAWG des jeux ajoutés à la collection de l'utilisateur
  gamescollection: {
    type: [Number],
    default: [],
  },
  // Références vers les avis publiés par l'utilisateur
  reviews: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  // Historique éventuel des votes effectués sur des avis
  votedReviews: [
    {
      reviewId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review",
      },
      voteType: {
        type: Boolean,
      },
    },
  ],
});

const User = mongoose.model("User", userSchema);

module.exports = User;
