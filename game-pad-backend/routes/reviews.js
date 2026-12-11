const express = require("express");
const Review = require("../models/Review");
const isAuthenticated = require("../middlewares/isAuthenticated");

const router = express.Router();

router.post("/reviews", isAuthenticated, async (req, res) => {
  try {
    const gameId = req.body.gameId;
    const title = req.body.title;
    const text = req.body.text;
    const rating = req.body.rating;

    if (!gameId || !title || !text) {
      return res
        .status(400)
        .json({ message: "gameId, title et text sont requis." });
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
    return res.status(201).json(review);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/reviews/:gameId", async (req, res) => {
  try {
    const reviews = await Review.find({
      gameId: Number(req.params.gameId),
    }).sort({ _id: -1 });
    return res.json(reviews);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
