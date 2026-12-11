const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  token: String,
  hash: String,
  salt: String,
  gamescollection: {
    type: [Number],
    default: [],
  },
  reviews: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  votedReviews: [
    {
      reviewId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review",
      },
      voteType: {
        type: String,
      },
    },
  ],
});

const User = mongoose.model("User", userSchema);

module.exports = User;
