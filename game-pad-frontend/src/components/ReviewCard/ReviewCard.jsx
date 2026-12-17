import { useState } from "react";
import { BsHandThumbsUp, BsHandThumbsDown } from "react-icons/bs";
import "./ReviewCard.css";

// Formate une date en texte lisible (ex. "Dec 14, 2026") avec les méthodes de l'objet Date
function formatCreatedAt(dateValue) {
  // Si aucune date n'est fournie, on retourne une chaîne vide
  if (!dateValue) {
    return "";
  }

  // Crée un objet Date à partir de la valeur reçue
  const date = new Date(dateValue);

  // Tableau des mois (index de 0 à 11, comme getMonth())
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  // Récupère le mois, le jour du mois et l'année
  const month = months[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();

  // Assemble le résultat final
  return month + " " + day + ", " + year;
}

// Carte d'un avis : contenu, auteur, votes (pouces haut/bas), score net et réponses
function ReviewCard(props) {
  const review = props.review;
  const [replyText, setReplyText] = useState("");

  // Récupère le nom de l'auteur selon la forme reçue dans l'objet review
  let authorName = "";
  if (review.user && review.user.username) {
    authorName = review.user.username;
  } else if (review.userId && review.userId.username) {
    authorName = review.userId.username;
  } else if (review.username) {
    authorName = review.username;
  }

  // Récupère l'avatar de l'auteur (ajouté côté backend ou présent sur l'utilisateur)
  let authorAvatar = "";
  if (review.avatar) {
    authorAvatar = review.avatar;
  } else if (review.userId && review.userId.avatar) {
    authorAvatar = review.userId.avatar;
  } else if (review.user && review.user.avatar) {
    authorAvatar = review.user.avatar;
  }

  const reviewDate = formatCreatedAt(review.createdAt);

  // Calcule le score net (votes positifs moins votes négatifs) et l'affichage associé
  let upvotesCount = 0;
  if (review.upvotedBy) {
    upvotesCount = review.upvotedBy.length;
  }

  let downvotesCount = 0;
  if (review.downvotedBy) {
    downvotesCount = review.downvotedBy.length;
  }

  const netScore = upvotesCount - downvotesCount;

  let scoreText = "0";
  if (netScore > 0) {
    scoreText = "+" + netScore;
  } else if (netScore < 0) {
    scoreText = String(netScore);
  }

  let scoreClass = "review-net-score";
  if (netScore > 0) {
    scoreClass = "review-net-score review-net-score-positive";
  } else if (netScore < 0) {
    scoreClass = "review-net-score review-net-score-negative";
  }

  // Vérifie si l'utilisateur connecté a déjà voté positivement ou négativement sur cet avis
  let hasUpvoted = false;
  if (props.userId && review.upvotedBy) {
    for (let i = 0; i < review.upvotedBy.length; i++) {
      if (String(review.upvotedBy[i]) === String(props.userId)) {
        hasUpvoted = true;
      }
    }
  }

  let hasDownvoted = false;
  if (props.userId && review.downvotedBy) {
    for (let i = 0; i < review.downvotedBy.length; i++) {
      if (String(review.downvotedBy[i]) === String(props.userId)) {
        hasDownvoted = true;
      }
    }
  }

  // Applique la classe active sur le pouce correspondant au vote de l'utilisateur
  let upButtonClass = "review-vote-btn";
  if (hasUpvoted) {
    upButtonClass = "review-vote-btn review-vote-btn-up";
  }

  let downButtonClass = "review-vote-btn";
  if (hasDownvoted) {
    downButtonClass = "review-vote-btn review-vote-btn-down";
  }

  // Met en valeur la carte si c'est l'avis le plus pertinent
  let cardClass = "review-card";
  if (props.isMostRelevant) {
    cardClass = "review-card review-card-relevant";
  }

  // Construit la liste des réponses associées à cet avis
  const replyItems = [];
  if (review.replies && review.replies.length > 0) {
    for (let i = 0; i < review.replies.length; i++) {
      const reply = review.replies[i];
      const replyDate = formatCreatedAt(reply.createdAt);

      replyItems.push(
        <li key={i} className="review-reply-item">
          <div className="review-reply-header">
            <span className="review-reply-author">{reply.username}</span>
            {replyDate && (
              <span className="review-reply-date">{replyDate}</span>
            )}
          </div>
          <p className="review-reply-text">{reply.text}</p>
        </li>,
      );
    }
  }

  // Envoie la réponse saisie puis vide le champ texte
  const handleReplySubmit = (event) => {
    event.preventDefault();
    if (!replyText || replyText.trim() === "") {
      return;
    }

    if (props.onReply) {
      props.onReply(review._id, replyText);
      setReplyText("");
    }
  };

  return (
    <article className={cardClass}>
      {/* Titre et texte de l'avis */}
      <div className="review-card-header">
        <h3 className="review-card-title">{review.title}</h3>
      </div>

      <p className="review-card-text">{review.text}</p>

      {/* Pied de carte : infos auteur/date à gauche et boutons de vote + score à droite */}
      <div className="review-card-footer">
        <div className="review-card-meta">
          {authorAvatar && (
            <img
              src={authorAvatar}
              alt={authorName}
              className="review-author-avatar"
            />
          )}
          {authorName && (
            <span className="review-card-author">{authorName}</span>
          )}
          {reviewDate && <span className="review-card-date">{reviewDate}</span>}
        </div>

        <div className="review-card-actions">
          <button
            type="button"
            className={upButtonClass}
            onClick={() => {
              if (props.onVote) {
                props.onVote(review._id, "up");
              }
            }}
          >
            <BsHandThumbsUp />
          </button>

          <button
            type="button"
            className={downButtonClass}
            onClick={() => {
              if (props.onVote) {
                props.onVote(review._id, "down");
              }
            }}
          >
            <BsHandThumbsDown />
          </button>

          <span className={scoreClass}>{scoreText}</span>
        </div>
      </div>

      {/* Liste des réponses déjà publiées sous l'avis */}
      {replyItems.length > 0 && (
        <div className="review-replies-section">
          <h4 className="review-replies-title">
            Replies ({replyItems.length})
          </h4>
          <ul className="review-replies-list">{replyItems}</ul>
        </div>
      )}

      {/* Formulaire pour ajouter une nouvelle réponse */}
      <form className="review-reply-form" onSubmit={handleReplySubmit}>
        <input
          type="text"
          className="review-reply-input"
          placeholder="Write a reply..."
          value={replyText}
          onChange={(event) => {
            setReplyText(event.target.value);
          }}
        />
        <button type="submit" className="review-reply-btn">
          Reply
        </button>
      </form>
    </article>
  );
}

export default ReviewCard;
