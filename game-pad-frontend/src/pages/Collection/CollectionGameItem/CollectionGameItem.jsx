import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { ThemeContext } from "../../../context/ThemeContext";
import GameCard from "../../../components/GameCard/GameCard";
import "../Collection.css";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
// Élément de la collection : récupère les infos d'un jeu selon son id et affiche sa carte + bouton de retrait
function CollectionGameItem(props) {
  const gameId = props.gameId;
  const onRemove = props.onRemove;

  const { theme } = useContext(ThemeContext);

  const [game, setGame] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Charge les détails du jeu depuis le backend à chaque changement de gameId
  useEffect(() => {
    const fetchGame = async () => {
      if (!gameId) {
        setGame(null);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        const response = await axios.get(`${API_URL}/games/${gameId}`);

        if (response.data) {
          setGame(response.data);
        } else {
          setGame(null);
        }
      } catch (error) {
        if (error.response) {
          console.log(error.response.data.message);
        } else {
          console.log(error.message);
        }
        setGame(null);
      }

      setIsLoading(false);
    };

    fetchGame();
  }, [gameId]);

  // Affichage temporaire pendant le chargement du jeu
  if (isLoading) {
    return (
      <div className={`collection-card-wrapper ${theme}`}>
        <p className="collection-status">Loading...</p>
      </div>
    );
  }

  // N'affiche rien si le jeu n'a pas pu être récupéré
  if (!game) {
    return null;
  }

  return (
    <div className={`collection-card-wrapper ${theme}`}>
      <GameCard game={game} />
      {/* Bouton (×) pour retirer ce jeu de la collection */}
      <button
        type="button"
        className="collection-remove-badge"
        onClick={() => {
          if (onRemove) {
            onRemove(gameId);
          }
        }}
      >
        ×
      </button>
    </div>
  );
}

export default CollectionGameItem;
