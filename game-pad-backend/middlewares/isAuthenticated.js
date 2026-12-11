const User = require("../models/User");

const isAuthenticated = async (req, res, next) => {
  if (req.headers.authorization) {
    const token = req.headers.authorization.replace("Bearer ", "");
    const user = await User.findOne({ token: token });

    if (!user) {
      return res.status(401).json({ message: "Utilisateur non trouvé." });
    } else {
      req.user = user;
      return next();
    }
  } else {
    return res.status(401).json({ message: "Token manquant." });
  }
};

module.exports = isAuthenticated;
