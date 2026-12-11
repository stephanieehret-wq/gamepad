import { useParams, useNavigate } from "react-router-dom";
import noCover from "../../assets/no-cover.jpg";
import axios from "axios";
import { useState, useEffect } from "react";
import { BsBookmark, BsBookmarkFill } from "react-icons/bs";
import { MdOutlineRateReview } from "react-icons/md";
import ReviewModal from "../../components/ReviewModal/ReviewModal";
import ReviewCard from "../../components/ReviewCard/ReviewCard";
import GameCard from "../../components/GameCard/GameCard";
import "./GameDetail.css";

function GameDetail(props) {
  const userToken = props.userToken;

  const params = useParams();
  const id = params.id;
  const navigate = useNavigate();

  const [game, setGame] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [seriesGames, setSeriesGames] = useState([]);
  const [isSaved, setIsSaved] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewError, setReviewError] = useState("");

  // Add a review to the database
  const handleAddReview = async (reviewData) => {
    if (!userToken) {
      navigate("/login");
      return;
    }

    setReviewError("");

    try {
      const response = await axios.post(
        "http://localhost:3000/reviews",
        {
          gameId: Number(id),
          title: reviewData.title,
          text: reviewData.text,
          rating: reviewData.rating ? reviewData.rating : 5,
        },
        {
          headers: {
            Authorization: "Bearer " + userToken,
          },
        },
      );

      const updatedReviews = [response.data];
      for (let i = 0; i < reviews.length; i++) {
        updatedReviews.push(reviews[i]);
      }
      setReviews(updatedReviews);
      setIsModalOpen(false);
    } catch (error) {
      console.log(error.message);
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        setReviewError(error.response.data.message);
      } else {
        setReviewError("Unable to publish review.");
      }
    }
  };

  // Toggle game in user's collection in the database
  const handleToggleCollection = async () => {
    if (!userToken) {
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:3000/user/collection",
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
      console.log(error.message);
    }
  };

  // 1. Load game details, series games, and reviews when id changes
  useEffect(() => {
    const fetchGameDetail = async () => {
      if (!id) {
        setGame(null);
        setSeriesGames([]);
        setReviews([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setReviewError("");

      try {
        const response = await axios.get("http://localhost:3000/games/" + id);
        if (response.data) {
          setGame(response.data);
        } else {
          setGame(null);
        }
      } catch (error) {
        console.log(error.message);
        setGame(null);
        setSeriesGames([]);
        setReviews([]);
        setIsLoading(false);
        return;
      }

      try {
        const seriesResponse = await axios.get(
          "http://localhost:3000/games/" + id + "/game-series",
        );
        if (seriesResponse.data && seriesResponse.data.results) {
          setSeriesGames(seriesResponse.data.results);
        } else {
          setSeriesGames([]);
        }
      } catch (error) {
        console.log(error.message);
        setSeriesGames([]);
      }

      try {
        const reviewsResponse = await axios.get(
          "http://localhost:3000/reviews/" + id,
        );
        if (reviewsResponse.data) {
          setReviews(reviewsResponse.data);
        } else {
          setReviews([]);
        }
      } catch (error) {
        console.log(error.message);
        setReviews([]);
      }

      setIsLoading(false);
    };

    fetchGameDetail();
  }, [id]);

  // 2. Check if game is already in user's collection when id or userToken changes
  useEffect(() => {
    const checkCollectionStatus = async () => {
      if (!id || !userToken) {
        setIsSaved(false);
        return;
      }

      try {
        const collectionResponse = await axios.get(
          "http://localhost:3000/user/collection",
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
        console.log(error.message);
        setIsSaved(false);
      }
    };

    checkCollectionStatus();
  }, [id, userToken]);

  if (isLoading) {
    return (
      <main className="container game-detail-main">
        <p className="game-detail-status">Loading...</p>
      </main>
    );
  }

  if (!game) {
    return (
      <main className="container game-detail-main">
        <p className="game-detail-status">Game not found.</p>
      </main>
    );
  }

  let coverImage = noCover;
  if (game.background_image) {
    coverImage = game.background_image;
  }

  let toggleButtonLabel = "Save to Collection";
  if (isSaved) {
    toggleButtonLabel = "Saved in Collection";
  }

  // Format comma-separated lists cleanly without optional chaining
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

  let ageRatingText = "N/A";
  if (game.esrb_rating && game.esrb_rating.name) {
    ageRatingText = game.esrb_rating.name;
  }

  let releasedText = "N/A";
  if (game.released) {
    releasedText = game.released;
  }

  return (
    <main className="container game-detail-main">
      <div className="game-detail-header">
        <h1 className="game-detail-title">{game.name}</h1>
      </div>

      <section className="game-detail-hero">
        <div className="game-detail-cover-box">
          <img src={coverImage} alt={game.name} className="game-detail-cover" />
        </div>

        <div className="game-detail-info">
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

          <div className="game-detail-about">
            <h2 className="game-detail-about-title">About</h2>
            <p className="game-detail-description">{game.description_raw}</p>
          </div>
        </div>
      </section>

      {isModalOpen && (
        <ReviewModal
          onClose={() => {
            setIsModalOpen(false);
          }}
          onAddReview={handleAddReview}
        />
      )}

      {seriesGames.length > 0 && (
        <section className="game-detail-section">
          <h2 className="game-detail-section-title">Games like {game.name}</h2>
          <div className="game-detail-series-list">
            {seriesGames.slice(0, 5).map((seriesGame) => {
              return <GameCard key={seriesGame.id} game={seriesGame} />;
            })}
          </div>
        </section>
      )}

      <section className="game-detail-section">
        <h2 className="game-detail-section-title">Reviews</h2>
        {reviews.length === 0 ? (
          <p className="game-detail-empty">No review for this game !</p>
        ) : (
          <ul className="game-detail-reviews-list">
            {reviews.map((review) => {
              return (
                <li key={review._id} className="game-detail-review-item">
                  <ReviewCard review={review} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}

export default GameDetail;
