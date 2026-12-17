import { useParams, useNavigate } from "react-router-dom";
import noCover from "../../assets/no-cover.jpg";
import axios from "axios";
import { useState, useEffect, useContext } from "react";
import { BsBookmark, BsBookmarkFill } from "react-icons/bs";
import { MdOutlineRateReview } from "react-icons/md";
import { ThemeContext } from "../../context/ThemeContext.jsx";
import SeriesGames from "../../components/SeriesGames/SeriesGames";
import GameReviews from "../../components/GameReviews/GameReviews.jsx";
import "./GameDetail.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Page détail d'un jeu : infos, collection, jeux similaires et avis avec votes/réponses
function GameDetail(props) {
  const userToken = props.userToken;
  const userId = props.userId;

  const { theme } = useContext(ThemeContext);

  const params = useParams();
  const id = params.id;
  const navigate = useNavigate();

  const [game, setGame] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [seriesGames, setSeriesGames] = useState([]);
  const [isSaved, setIsSaved] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reviewError, setReviewError] = useState("");

  // Ajoute ou retire le jeu de la collection de l'utilisateur connecté
  const handleToggleCollection = async () => {
    if (!userToken) {
      navigate("/login");
      return;
    }

    if (!game || !game.id) {
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/user/collection`,
        {
          gameId: Number(game.id),
        },
        {
          headers: {
            Authorization: "Bearer " + userToken,
          },
        },
      );

      if (response.data && response.data.gamescollection) {
        let saved = false;
        for (let i = 0; i < response.data.gamescollection.length; i++) {
          if (Number(response.data.gamescollection[i]) === Number(game.id)) {
            saved = true;
          }
        }
        setIsSaved(saved);
      } else {
        if (isSaved) {
          setIsSaved(false);
        } else {
          setIsSaved(true);
        }
      }
    } catch (error) {
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        console.log(error.response.data.message);
      } else {
        console.log(error.message);
      }
    }
  };

  // Charge la fiche du jeu et les jeux de la même série lorsque l'id change
  useEffect(() => {
    setSeriesGames([]);

    if (!id) {
      setGame(null);
      setIsLoading(false);
      return;
    }

    const fetchGameDetail = async () => {
      setIsLoading(true);
      setReviewError("");

      // Récupération des informations principales du jeu
      try {
        const response = await axios.get(`${API_URL}/games/${id}`);
        if (response.data) {
          setGame(response.data);
        } else {
          setGame(null);
        }
      } catch (error) {
        if (
          error.response &&
          error.response.data &&
          error.response.data.message
        ) {
          console.log(error.response.data.message);
        } else {
          console.log(error.message);
        }
        setGame(null);
        setIsLoading(false);
        return;
      }

      // Récupération des jeux liés / de la même série
      try {
        const seriesResponse = await axios.get(
          `${API_URL}/games/${id}/game-series`,
        );
        if (seriesResponse.data && seriesResponse.data.results) {
          setSeriesGames(seriesResponse.data.results);
        }
      } catch (error) {
        if (
          error.response &&
          error.response.data &&
          error.response.data.message
        ) {
          console.log(error.response.data.message);
        } else {
          console.log(error.message);
        }
      }

      setIsLoading(false);
    };

    fetchGameDetail();
  }, [id]);

  // Vérifie si le jeu est déjà présent dans la collection de l'utilisateur connecté
  useEffect(() => {
    const checkCollectionStatus = async () => {
      if (!id || !userToken) {
        setIsSaved(false);
        return;
      }

      try {
        const collectionResponse = await axios.get(
          `${API_URL}/user/collection`,
          {
            headers: {
              Authorization: "Bearer " + userToken,
            },
          },
        );

        let gameIds = [];
        if (
          collectionResponse.data &&
          collectionResponse.data.gamescollection
        ) {
          gameIds = collectionResponse.data.gamescollection;
        }

        let alreadySaved = false;
        for (let i = 0; i < gameIds.length; i++) {
          if (Number(gameIds[i]) === Number(id)) {
            alreadySaved = true;
          }
        }
        setIsSaved(alreadySaved);
      } catch (error) {
        if (
          error.response &&
          error.response.data &&
          error.response.data.message
        ) {
          console.log(error.response.data.message);
        } else {
          console.log(error.message);
        }
        setIsSaved(false);
      }
    };

    checkCollectionStatus();
  }, [id, userToken]);

  // État de chargement initial
  if (isLoading) {
    return (
      <main className={`container game-detail-main ${theme}`}>
        <p className="game-detail-status">Loading...</p>
      </main>
    );
  }

  // Cas où aucun jeu n'est trouvé
  if (!game) {
    return (
      <main className={`container game-detail-main ${theme}`}>
        <p className="game-detail-status">Game not found.</p>
      </main>
    );
  }

  // Image de couverture ou image de remplacement
  let coverImage = noCover;
  if (game.background_image) {
    coverImage = game.background_image;
  }

  // Libellé du bouton de collection selon l'état sauvegardé ou non
  let toggleButtonLabel = "Save to Collection";
  if (isSaved) {
    toggleButtonLabel = "Saved in Collection";
  }

  // Mise en forme des listes (plateformes, genres, éditeurs, développeurs) avec des boucles explicites
  let platformsText = "N/A";
  if (game.platforms && game.platforms.length > 0) {
    const names = [];
    for (let i = 0; i < game.platforms.length; i++) {
      if (game.platforms[i].platform && game.platforms[i].platform.name) {
        names.push(game.platforms[i].platform.name);
      }
    }
    if (names.length > 0) {
      platformsText = names.join(", ");
    }
  }

  let genresText = "N/A";
  if (game.genres && game.genres.length > 0) {
    const names = [];
    for (let i = 0; i < game.genres.length; i++) {
      if (game.genres[i].name) {
        names.push(game.genres[i].name);
      }
    }
    if (names.length > 0) {
      genresText = names.join(", ");
    }
  }

  let publishersText = "N/A";
  if (game.publishers && game.publishers.length > 0) {
    const names = [];
    for (let i = 0; i < game.publishers.length; i++) {
      if (game.publishers[i].name) {
        names.push(game.publishers[i].name);
      }
    }
    if (names.length > 0) {
      publishersText = names.join(", ");
    }
  }

  let developersText = "N/A";
  if (game.developers && game.developers.length > 0) {
    const names = [];
    for (let i = 0; i < game.developers.length; i++) {
      if (game.developers[i].name) {
        names.push(game.developers[i].name);
      }
    }
    if (names.length > 0) {
      developersText = names.join(", ");
    }
  }

  // Classification d'âge (ESRB) du jeu, "N/A" si absente
  let ageRatingText = "N/A";
  if (game.esrb_rating && game.esrb_rating.name) {
    ageRatingText = game.esrb_rating.name;
  }

  // Date de sortie du jeu
  let releasedText = "N/A";
  if (game.released) {
    releasedText = game.released;
  }

  return (
    <main className={`container game-detail-main ${theme}`}>
      {/* Titre principal du jeu */}
      <div className="game-detail-header">
        <h1 className="game-detail-title">{game.name}</h1>
      </div>

      {/* Zone haute : visuel à gauche et actions + métadonnées + description à droite */}
      <section className="game-detail-hero">
        <div className="game-detail-cover-box">
          <img src={coverImage} alt={game.name} className="game-detail-cover" />
        </div>

        <div className="game-detail-info">
          {/* Boutons d'action en haut à droite */}
          <div className="game-detail-actions">
            <button
              type="button"
              className={
                isSaved
                  ? "game-detail-btn game-detail-btn-saved"
                  : "game-detail-btn"
              }
              onClick={handleToggleCollection}
            >
              <span>{toggleButtonLabel}</span>
              {isSaved ? <BsBookmarkFill /> : <BsBookmark />}
            </button>

            <button
              type="button"
              className="game-detail-btn"
              onClick={() => {
                if (!userToken) {
                  navigate("/login");
                } else {
                  setReviewError("");
                  setIsModalOpen(true);
                }
              }}
            >
              <span>Add a Review</span>
              <MdOutlineRateReview />
            </button>
          </div>

          {reviewError && <p className="game-detail-error">{reviewError}</p>}

          {/* Grille des informations techniques du jeu */}
          <div className="game-detail-meta-grid">
            <div className="game-detail-meta-col">
              <div className="game-detail-meta-block">
                <span className="game-detail-meta-label">Platforms</span>
                <p className="game-detail-meta-value">{platformsText}</p>
              </div>

              <div className="game-detail-meta-block">
                <span className="game-detail-meta-label">Released date</span>
                <p className="game-detail-meta-value">{releasedText}</p>
              </div>

              <div className="game-detail-meta-block">
                <span className="game-detail-meta-label">Publisher</span>
                <p className="game-detail-meta-value">{publishersText}</p>
              </div>
            </div>

            <div className="game-detail-meta-col">
              <div className="game-detail-meta-block">
                <span className="game-detail-meta-label">Genre</span>
                <p className="game-detail-meta-value">{genresText}</p>
              </div>

              <div className="game-detail-meta-block">
                <span className="game-detail-meta-label">Developer</span>
                <p className="game-detail-meta-value">{developersText}</p>
              </div>

              <div className="game-detail-meta-block">
                <span className="game-detail-meta-label">Age rating</span>
                <p className="game-detail-meta-value">{ageRatingText}</p>
              </div>
            </div>
          </div>

          {/* Description complète du jeu */}
          <div className="game-detail-about">
            <h2 className="game-detail-about-title">About</h2>
            <p className="game-detail-description">{game.description_raw}</p>
          </div>
        </div>
      </section>

      {/* Section des jeux similaires / de la même série */}
      <SeriesGames gameName={game.name} seriesGames={seriesGames} />

      {/* Section des avis utilisateurs */}
      <GameReviews
        gameId={id}
        userToken={userToken}
        userId={userId}
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        reviewError={reviewError}
        setReviewError={setReviewError}
      />
    </main>
  );
}

export default GameDetail;
