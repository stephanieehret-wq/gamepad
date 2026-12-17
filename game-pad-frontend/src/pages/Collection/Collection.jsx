import { useState, useEffect, useContext } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { ThemeContext } from "../../context/ThemeContext";
import CollectionGameItem from "./CollectionGameItem/CollectionGameItem";
import "./Collection.css";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
// Page "My Collection" : affiche la liste des jeux enregistrés par l'utilisateur connecté
function Collection(props) {
  const userToken = props.userToken;

  const { theme } = useContext(ThemeContext);

  const [gameIds, setGameIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Récupère les identifiants des jeux de la collection depuis le backend
  useEffect(() => {
    const fetchCollectionIds = async () => {
      if (!userToken) {
        return;
      }

      setIsLoading(true);

      try {
        const response = await axios.get(`${API_URL}/user/collection`, {
          headers: {
            Authorization: "Bearer " + userToken,
          },
        });

        let ids = [];
        if (response.data && response.data.gamescollection) {
          ids = response.data.gamescollection;
        }

        setGameIds(ids);
        setIsLoading(false);
      } catch (error) {
        if (error.response) {
          console.log(error.response.data.message);
        } else {
          console.log(error.message);
        }
        setIsLoading(false);
      }
    };

    fetchCollectionIds();
  }, [userToken]);

  // Retire un jeu de la collection côté serveur puis met à jour le tableau affiché
  const handleRemoveGame = async (gameIdToRemove) => {
    try {
      await axios.post(
        `${API_URL}/user/collection`,
        {
          gameId: Number(gameIdToRemove),
        },
        {
          headers: {
            Authorization: "Bearer " + userToken,
          },
        },
      );

      // Reconstruit la liste sans l'identifiant du jeu retiré
      const updatedIds = [];
      for (let i = 0; i < gameIds.length; i++) {
        if (Number(gameIds[i]) !== Number(gameIdToRemove)) {
          updatedIds.push(gameIds[i]);
        }
      }
      setGameIds(updatedIds);
    } catch (error) {
      if (error.response) {
        console.log(error.response.data.message);
      } else {
        console.log(error.message);
      }
    }
  };

  // Si l'utilisateur n'est pas connecté, redirection automatique vers /login
  if (!userToken) {
    return <Navigate to="/login" />;
  }

  // Affichage pendant le chargement de la collection
  if (isLoading) {
    return (
      <main className={`container collection-main ${theme}`}>
        <p className="collection-status">Loading...</p>
      </main>
    );
  }

  return (
    <main className={`container collection-main ${theme}`}>
      <h1 className="collection-title">My Collection</h1>

      {/* Message si la collection est vide, sinon liste des cartes de jeux */}
      {gameIds.length === 0 ? (
        <p className="collection-status">Your collection is empty.</p>
      ) : (
        <section className="collection-list">
          {gameIds.map((gameId) => {
            return (
              <CollectionGameItem
                key={gameId}
                gameId={gameId}
                onRemove={handleRemoveGame}
              />
            );
          })}
        </section>
      )}
    </main>
  );
}

export default Collection;
