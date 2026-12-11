import "./ReviewCard.css";

function ReviewCard(props) {
  const review = props.review;

  let authorName = "";
  if (review.user && review.user.username) {
    authorName = review.user.username;
  } else if (review.username) {
    authorName = review.username;
  }

  return (
    <article className="review-card">
      <div className="review-card-header">
        <h3 className="review-card-title">{review.title}</h3>
        {authorName && (
          <span className="review-card-author">by {authorName}</span>
        )}
      </div>
      <p className="review-card-text">{review.text}</p>
    </article>
  );
}

export default ReviewCard;
