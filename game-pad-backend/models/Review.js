const mongoose = require("mongoose");

// Sous-schéma représentant une réponse postée sous un avis
const replySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Schéma principal d'un avis publié sur un jeu
const reviewSchema = new mongoose.Schema(
  {
    // Identifiant numérique du jeu (côté RAWG)
    gameId: {
      type: Number,
      required: true,
    },
    // Pseudo et référence de l'auteur de l'avis
    username: {
      type: String,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Titre, contenu et note de l'avis
    title: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      default: 5,
    },
    // Compteurs de votes positifs et négatifs
    upvotes: {
      type: Number,
      default: 0,
    },
    downvotes: {
      type: Number,
      default: 0,
    },
    // Listes des identifiants d'utilisateurs ayant voté pour ou contre l'avis
    upvotedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    downvotedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    // Tableau des réponses imbriquées sous l'avis
    replies: [replySchema],
  },
  {
    timestamps: true,
  },
);

const Review = mongoose.model("Review", reviewSchema);

module.exports = Review;
