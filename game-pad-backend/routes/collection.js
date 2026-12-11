const express = require("express");
const isAuthenticated = require("../middlewares/isAuthenticated");

const router = express.Router();

router.post("/user/collection", isAuthenticated, async (req, res) => {
  try {
    const gameId = Number(req.body.gameId);

    if (!req.body.gameId || Number.isNaN(gameId)) {
      return res.status(400).json({ message: "Game ID is required." });
    }

    const user = req.user;
    const index = user.gamescollection.indexOf(gameId);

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

router.delete("/user/collection/:gameId", isAuthenticated, async (req, res) => {
  try {
    const gameId = Number(req.params.gameId);

    if (!req.params.gameId || Number.isNaN(gameId)) {
      return res.status(400).json({ message: "Game ID is required." });
    }

    const user = req.user;
    const index = user.gamescollection.indexOf(gameId);

    if (!user.gamescollection.includes(gameId)) {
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

router.get("/user/collection", isAuthenticated, (req, res) => {
  return res.json({
    gamescollection: req.user.gamescollection,
  });
});

module.exports = router;
