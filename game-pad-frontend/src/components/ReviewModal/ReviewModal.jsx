import { useState, useEffect } from "react";
import "./ReviewModal.css";

// Modale permettant d'écrire et de publier un nouvel avis sur un jeu
function ReviewModal(props) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  // Empêche le défilement de la page derrière la modale tant qu'elle est ouverte
  useEffect(() => {
    document.body.style.overflow = "hidden";

    // Restaure le défilement normal lorsque la modale se ferme
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  // Vérifie les champs, envoie le nouvel avis puis réinitialise et ferme la modale
  const handleSubmit = (event) => {
    event.preventDefault();
    if (title.trim() === "" || text.trim() === "") {
      return;
    }
    props.onAddReview({ title: title.trim(), text: text.trim() });
    setTitle("");
    setText("");
    props.onClose();
  };

  return (
    // Clic sur l'arrière-plan sombre : ferme la modale
    <div
      className="review-modal-backdrop"
      onClick={() => {
        props.onClose();
      }}
    >
      {/* Empêche le clic à l'intérieur de la boîte de fermer la modale */}
      <section
        className="review-modal-box"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <div className="review-modal-header">
          <h2 className="review-modal-title">Write a Review</h2>
          <button
            type="button"
            className="review-modal-close-btn"
            aria-label="Close modal"
            onClick={() => {
              props.onClose();
            }}
          >
            ×
          </button>
        </div>

        {/* Formulaire de saisie du titre et du contenu de l'avis */}
        <form onSubmit={handleSubmit} className="review-modal-form">
          <div className="review-modal-field">
            <label htmlFor="title" className="review-modal-label">
              Review title
            </label>
            <input
              type="text"
              id="title"
              className="review-modal-input"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
              }}
              required
            />
          </div>

          <div className="review-modal-field">
            <label htmlFor="text" className="review-modal-label">
              Review text
            </label>
            <textarea
              id="text"
              className="review-modal-textarea"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
              }}
              required
            />
          </div>

          <div className="review-modal-actions">
            <button type="submit" className="review-modal-submit-btn">
              Publish
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ReviewModal;
