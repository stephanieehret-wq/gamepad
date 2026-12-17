const express = require("express");
const axios = require("axios");

const router = express.Router();
const apiKey = process.env.RAWG_API_KEY;

// Récupère la liste des jeux depuis l'API RAWG avec pagination, recherche, filtres et tri
router.post("/games", async (req, res) => {
  try {
    // Valeurs par défaut pour la pagination
    let page = 1;
    if (req.body && req.body.page) {
      page = req.body.page;
    }

    let pageSize = 20;
    if (req.body && req.body.page_size) {
      pageSize = req.body.page_size;
    }

    // Paramètres de base envoyés à l'API RAWG (incluant la clé API côté serveur)
    const params = {
      key: apiKey,
      page: page,
      page_size: pageSize,
    };

    // Ajoute dynamiquement les autres critères non vides (search, platforms, genres, ordering, etc.)
    if (req.body) {
      const keys = Object.keys(req.body);
      for (let i = 0; i < keys.length; i++) {
        const filterName = keys[i];
        if (
          filterName !== "page" &&
          filterName !== "page_size" &&
          req.body[filterName]
        ) {
          params[filterName] = req.body[filterName];
        }
      }
    }

    const response = await axios.get("https://api.rawg.io/api/games", {
      params: params,
    });

    return res.json(response.data);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Récupère les informations détaillées d'un jeu selon son identifiant RAWG
router.get("/games/:id", async (req, res) => {
  try {
    const response = await axios.get(
      "https://api.rawg.io/api/games/" + req.params.id,
      {
        params: { key: apiKey },
      },
    );
    return res.json(response.data);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Récupère les jeux liés ou de la même série pour un identifiant de jeu donné
router.get("/games/:id/game-series", async (req, res) => {
  try {
    const response = await axios.get(
      "https://api.rawg.io/api/games/" + req.params.id + "/game-series",
      {
        params: { key: apiKey },
      },
    );
    return res.json(response.data);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
