const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://localhost:27017/game-pad-backend");

const gamesRoutes = require("./routes/games");
const authRoutes = require("./routes/auth");
const collectionRoutes = require("./routes/collection");
const reviewsRoutes = require("./routes/reviews");

app.get("/", (req, res) => {
  res.json({ message: "Hello" });
});

app.use(gamesRoutes);
app.use(authRoutes);
app.use(collectionRoutes);
app.use(reviewsRoutes);

app.all(/.*/, (req, res) => {
  res.status(404).json({ message: "Cette route n'existe pas." });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Server has started");
});
