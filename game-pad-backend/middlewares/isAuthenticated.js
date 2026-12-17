const User = require("../models/User");
// Middleware qui vérifie le token Bearer et attache l'utilisateur connecté à req.user
const isAuthenticated = async (req, res, next) => {
  // Vérifie la présence d'un en-tête Authorization
  if (req.headers.authorization) {
    // Extrait le token en retirant le préfixe "Bearer "
    const token = req.headers.authorization.replace("Bearer ", "");

    // Recherche l'utilisateur correspondant à ce token en base de données
    const user = await User.findOne({ token: token });

    // Si aucun utilisateur n'est trouvé, la requête est refusée (401)
    if (!user) {
      return res.status(401).json({ message: "User not found." });
    } else {
      // Stocke l'utilisateur dans req.user pour les routes protégées suivantes
      req.user = user;
      return next();
    }
  } else {
    // Aucun token fourni dans les en-têtes
    return res.status(401).json({ message: "Missing token." });
  }
};

module.exports = isAuthenticated;
