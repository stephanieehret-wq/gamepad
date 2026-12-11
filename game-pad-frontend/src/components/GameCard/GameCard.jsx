import { Link } from "react-router-dom";
import noCover from "../../assets/no-cover.jpg";
import "./GameCard.css";

function GameCard(props) {
  const game = props.game;

  return (
    <Link to={"/game/" + game.id} className="game-card-link">
      <article className="game-card">
        <img
          src={game.background_image ? game.background_image : noCover}
          alt={game.name}
          className="game-card-image"
        />

        <div className="game-card-overlay">
          <h2 className="game-card-title">{game.name}</h2>
          {game.rating ? (
            <p className="game-card-rating">Rating: {game.rating}</p>
          ) : (
            <p className="game-card-rating">No rating</p>
          )}
        </div>
      </article>
    </Link>
  );
}

export default GameCard;
