import { Link } from "react-router-dom";
import noCover from "../../assets/no-cover.jpg";
import "./GameCard.css";

// Carte d'un jeu affichée dans la grille (image, titre et note)
function GameCard(props) {
  const game = props.game;

  return (
    // Lien qui redirige vers la page de détail du jeu grâce à son id
    <Link to={"/game/" + game.id} className="game-card-link">
      <article className="game-card">
        {/* Image du jeu, ou image par défaut si aucune couverture n'est disponible */}
        <img
          src={game.background_image ? game.background_image : noCover}
          alt={game.name}
          className="game-card-image"
        />

        {/* Bandeau superposé en bas de la carte avec le nom et la note */}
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
