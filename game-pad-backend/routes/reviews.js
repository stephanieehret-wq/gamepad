const express = require("express");
const Review = require("../models/Review");
const User = require("../models/User");
const isAuthenticated = require("../middlewares/isAuthenticated");

const router = express.Router();

// Ajoute l'avatar de l'auteur sur chaque avis sans modifier le modèle Review
async function attachAvatarsToReviews(reviews) {
  if (!reviews || reviews.length === 0) {
    return reviews;
  }

  // Je récupère les identifiants uniques des auteurs des avis
  const userIds = [];
  for (let i = 0; i < reviews.length; i++) {
    if (reviews[i].userId) {
      const idStr = String(reviews[i].userId);
      if (userIds.indexOf(idStr) === -1) {
        userIds.push(idStr);
      }
    }
  }

  // Je récupère les utilisateurs correspondants en une seule requête
  const users = await User.find({ _id: { $in: userIds } }).select(
    "username avatar",
  );

  // J'associe chaque userId à son avatar
  const avatarByUserId = {};
  for (let i = 0; i < users.length; i++) {
    if (users[i].avatar) {
      avatarByUserId[String(users[i]._id)] = users[i].avatar;
    }
  }

  // Je construis un nouvel objet par avis avec son avatar
  const enrichedReviews = [];
  for (let i = 0; i < reviews.length; i++) {
    const item = reviews[i];
    const key = item.userId ? String(item.userId) : "";

    let userAvatar = "";
    if (key && avatarByUserId[key]) {
      userAvatar = avatarByUserId[key];
    }

    enrichedReviews.push({
      _id: item._id,
      gameId: item.gameId,
      username: item.username,
      userId: item.userId,
      title: item.title,
      text: item.text,
      rating: item.rating,
      upvotedBy: item.upvotedBy,
      downvotedBy: item.downvotedBy,
      replies: item.replies,
      createdAt: item.createdAt,
      avatar: userAvatar,
    });
  }

  return enrichedReviews;
}

// Crée un nouvel avis pour un jeu (utilisateur authentifié requis)
router.post("/reviews", isAuthenticated, async (req, res) => {
  try {
    const gameId = req.body.gameId;
    const title = req.body.title;
    const text = req.body.text;
    const rating = req.body.rating;

    // Vérifie que les champs essentiels sont présents
    if (!gameId || !title || !text) {
      return res
        .status(400)
        .json({ message: "gameId, title and text are required." });
    }

    const review = new Review({
      gameId: gameId,
      title: title,
      text: text,
      rating: rating,
      username: req.user.username,
      userId: req.user._id,
    });

    await review.save();

    // Ajoute l'avatar de l'auteur avant de renvoyer l'avis créé
    const enriched = await attachAvatarsToReviews([review]);
    return res.status(201).json(enriched[0]);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Récupère tous les avis d'un jeu du plus récent au plus ancien, enrichis avec l'avatar
router.get("/reviews/:gameId", async (req, res) => {
  try {
    const reviews = await Review.find({
      gameId: Number(req.params.gameId),
    }).sort({ _id: -1 });

    const enrichedReviews = await attachAvatarsToReviews(reviews);
    return res.json(enrichedReviews);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Gère le vote ("up" ou "down") d'un utilisateur sur un avis (ajout, retrait ou bascule)
router.post("/reviews/:id/vote", isAuthenticated, async (req, res) => {
  try {
    const voteType = req.body.type;

    if (voteType !== "up" && voteType !== "down") {
      return res.status(400).json({ message: "no votes" });
    }

    const foundReview = await Review.findById(req.params.id);
    if (!foundReview) {
      return res.status(404).json({ message: "Review not found" });
    }

    // Vérifie si l'utilisateur a déjà voté positivement ou négativement sur cet avis
    let hasUpvoted = false;
    for (let i = 0; i < foundReview.upvotedBy.length; i++) {
      if (String(foundReview.upvotedBy[i]) === String(req.user._id)) {
        hasUpvoted = true;
      }
    }

    let hasDownvoted = false;
    for (let i = 0; i < foundReview.downvotedBy.length; i++) {
      if (String(foundReview.downvotedBy[i]) === String(req.user._id)) {
        hasDownvoted = true;
      }
    }

    let activeList = [];
    let otherList = [];
    let alreadyVoted = false;

    if (voteType === "up") {
      activeList = foundReview.upvotedBy;
      otherList = foundReview.downvotedBy;
      alreadyVoted = hasUpvoted;
    } else {
      activeList = foundReview.downvotedBy;
      otherList = foundReview.upvotedBy;
      alreadyVoted = hasDownvoted;
    }

    const nextActiveList = [];
    const nextOtherList = [];

    // Si l'utilisateur avait déjà ce vote actif, on le retire ; sinon on l'ajoute et on retire l'éventuel vote opposé
    if (alreadyVoted) {
      for (let i = 0; i < activeList.length; i++) {
        if (String(activeList[i]) !== String(req.user._id)) {
          nextActiveList.push(activeList[i]);
        }
      }
      for (let i = 0; i < otherList.length; i++) {
        nextOtherList.push(otherList[i]);
      }
    } else {
      for (let i = 0; i < activeList.length; i++) {
        nextActiveList.push(activeList[i]);
      }
      nextActiveList.push(req.user._id);

      for (let i = 0; i < otherList.length; i++) {
        if (String(otherList[i]) !== String(req.user._id)) {
          nextOtherList.push(otherList[i]);
        }
      }
    }

    if (voteType === "up") {
      foundReview.upvotedBy = nextActiveList;
      foundReview.downvotedBy = nextOtherList;
    } else {
      foundReview.downvotedBy = nextActiveList;
      foundReview.upvotedBy = nextOtherList;
    }

    await foundReview.save();
    const enriched = await attachAvatarsToReviews([foundReview]);
    return res.json(enriched[0]);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Ajoute une réponse sous un avis existant
router.post("/reviews/:id/replies", isAuthenticated, async (req, res) => {
  try {
    const text = req.body.text;
    if (!text || text.trim() === "") {
      return res.status(400).json({ message: "text is required." });
    }

    const foundReview = await Review.findById(req.params.id);
    if (!foundReview) {
      return res.status(404).json({ message: "Review not found" });
    }

    foundReview.replies.push({
      username: req.user.username,
      userId: req.user._id,
      text: text,
    });

    await foundReview.save();
    const enriched = await attachAvatarsToReviews([foundReview]);
    return res.json(enriched[0]);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
