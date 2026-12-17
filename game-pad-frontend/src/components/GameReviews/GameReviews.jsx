import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ReviewModal from "../ReviewModal/ReviewModal";
import ReviewCard from "../ReviewCard/ReviewCard";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
// Calcule le score net d'un avis (votes positifs moins votes négatifs)
function getReviewNetScore(review) {
  let upCount = 0;
  if (review && review.upvotedBy && Array.isArray(review.upvotedBy)) {
    upCount = review.upvotedBy.length;
  }

  let downCount = 0;
  if (review && review.downvotedBy && Array.isArray(review.downvotedBy)) {
    downCount = review.downvotedBy.length;
  }

  return upCount - downCount;
}

// Remplace l'avis mis à jour dans la liste sans toucher aux autres avis
function replaceReviewInList(reviewsList, updatedReview) {
  const nextReviews = [];
  for (let i = 0; i < reviewsList.length; i++) {
    if (reviewsList[i]._id === updatedReview._id) {
      nextReviews.push(updatedReview);
    } else {
      nextReviews.push(reviewsList[i]);
    }
  }
  return nextReviews;
}

// Gère les avis d'un jeu : chargement, création via modale, votes, réponses et tri par pertinence
function GameReviews(props) {
  const gameId = props.gameId;
  const userToken = props.userToken;
  const userId = props.userId;
  const isModalOpen = props.isModalOpen;
  const setIsModalOpen = props.setIsModalOpen;
  const reviewError = props.reviewError;
  const setReviewError = props.setReviewError;

  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);

  // Charge les avis associés au jeu lorsque l'identifiant change
  useEffect(() => {
    if (!gameId) {
      setReviews([]);
      return;
    }

    const fetchReviews = async () => {
      try {
        const reviewsResponse = await axios.get(`${API_URL}/reviews/${gameId}`);
        if (reviewsResponse.data) {
          setReviews(reviewsResponse.data);
        } else {
          setReviews([]);
        }
      } catch (error) {
        console.log(error.message);
      }
    };

    fetchReviews();
  }, [gameId]);

  // Publie un nouvel avis en base puis l'ajoute en tête de liste
  const handleAddReview = async (reviewData) => {
    if (!userToken) {
      navigate("/login");
      return;
    }

    if (setReviewError) {
      setReviewError("");
    }

    try {
      const response = await axios.post(
        `${API_URL}/reviews`,
        {
          gameId: Number(gameId),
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
      if (setReviewError) {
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
    }
  };

  // Envoie un vote ("up" ou "down") sur un avis et met à jour cet avis dans la liste
  const handleVoteReview = async (reviewId, voteType) => {
    if (!userToken) {
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/reviews/${reviewId}/vote`,
        {
          type: voteType,
        },
        {
          headers: {
            Authorization: "Bearer " + userToken,
          },
        },
      );

      setReviews(replaceReviewInList(reviews, response.data));
    } catch (error) {
      console.log(error.message);
    }
  };

  // Ajoute une réponse à un avis et met à jour l'avis concerné
  const handleAddReply = async (reviewId, replyText) => {
    if (!userToken) {
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/reviews/${reviewId}/replies`,
        {
          text: replyText,
        },
        {
          headers: {
            Authorization: "Bearer " + userToken,
          },
        },
      );

      setReviews(replaceReviewInList(reviews, response.data));
    } catch (error) {
      console.log(error.message);
    }
  };

  // Identifie l'avis le plus pertinent (celui qui a le meilleur score net de votes)
  let mostRelevantReviewId = null;
  if (reviews.length > 0) {
    let bestReview = reviews[0];
    let bestScore = getReviewNetScore(reviews[0]);

    for (let i = 1; i < reviews.length; i++) {
      const currentScore = getReviewNetScore(reviews[i]);
      if (currentScore > bestScore) {
        bestScore = currentScore;
        bestReview = reviews[i];
      }
    }

    mostRelevantReviewId = bestReview._id;
  }

  // Copie la liste des avis et place l'avis le plus pertinent en première position
  const sortedReviews = [];
  for (let i = 0; i < reviews.length; i++) {
    if (reviews[i]._id === mostRelevantReviewId) {
      sortedReviews.unshift(reviews[i]);
    } else {
      sortedReviews.push(reviews[i]);
    }
  }

  return (
    <>
      {/* Modale de création d'avis quand elle est ouverte */}
      {isModalOpen && (
        <ReviewModal
          onClose={() => {
            setIsModalOpen(false);
          }}
          onAddReview={handleAddReview}
        />
      )}

      {/* Section des avis utilisateurs */}
      <section className="game-detail-section">
        <h2 className="game-detail-section-title">
          Reviews <span>{reviews.length}</span>
        </h2>

        {reviews.length === 0 ? (
          <p className="game-detail-empty">No review for this game !</p>
        ) : (
          <div className="game-detail-reviews-wrapper">
            <h3 className="game-detail-most-relevant-title">
              Most relevant review
            </h3>

            <ul className="game-detail-reviews-list">
              {sortedReviews.map((review) => {
                const isMostRelevant = review._id === mostRelevantReviewId;

                return (
                  <li key={review._id} className="game-detail-review-item">
                    <ReviewCard
                      review={review}
                      userId={userId}
                      isMostRelevant={isMostRelevant}
                      onVote={handleVoteReview}
                      onReply={handleAddReply}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </>
  );
}

export default GameReviews;
