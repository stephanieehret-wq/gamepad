import { useState, useEffect } from "react";
import "./ReviewModal.css";

function ReviewModal(props) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  useEffect(() => {
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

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
    <div
      className="review-modal-backdrop"
      onClick={() => {
        props.onClose();
      }}
    >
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
