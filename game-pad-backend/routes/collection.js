const express = require("express");
const isAuthenticated = require("../middlewares/isAuthenticated");
const User = require("../models/User");
const router = express.Router();

// Ajoute ou retire un jeu de la collection de l'utilisateur connecté (toggle)
router.post("/user/collection", isAuthenticated, async (req, res) => {
  try {
    const gameId = Number(req.body.gameId);

    // Vérifie que gameId est bien fourni et correspond à un nombre valide
    if (!req.body.gameId || Number.isNaN(gameId)) {
      return res.status(400).json({ message: "Game ID is required." });
    }

    const user = req.user;
    const index = user.gamescollection.indexOf(gameId);

    // Si le jeu est déjà présent dans la collection, on le retire ; sinon on l'ajoute
    if (index !== -1) {
      user.gamescollection.splice(index, 1);
      await user.save();

      return res.json({
        message: "Game removed from collection.",
        gamescollection: user.gamescollection,
      });
    } else {
      user.gamescollection.push(gameId);
      await user.save();

      return res.json({
        message: "Game added to collection.",
        gamescollection: user.gamescollection,
      });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Supprime un jeu précis de la collection via son identifiant dans l'URL
router.delete("/user/collection/:gameId", isAuthenticated, async (req, res) => {
  try {
    const gameId = Number(req.params.gameId);

    // Vérifie que le paramètre gameId est bien présent et numérique
    if (!req.params.gameId || Number.isNaN(gameId)) {
      return res.status(400).json({ message: "Game ID is required." });
    }

    const user = req.user;
    const index = user.gamescollection.indexOf(gameId);

    // Renvoie 404 si le jeu ne figure pas dans la collection de l'utilisateur
    if (index === -1) {
      return res.status(404).json({ message: "Game not found in collection." });
    } else {
      user.gamescollection.splice(index, 1);
      await user.save();

      return res.json({
        message: "Game removed from collection.",
        gamescollection: user.gamescollection,
      });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Récupère la liste des identifiants de jeux enregistrés dans la collection de l'utilisateur
router.get("/user/collection", isAuthenticated, (req, res) => {
  return res.json({
    gamescollection: req.user.gamescollection,
  });
});

module.exports = router;
