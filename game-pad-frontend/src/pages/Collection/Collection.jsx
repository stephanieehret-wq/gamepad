import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import GameCard from "../../components/GameCard/GameCard";
import "./Collection.css";

function Collection(props) {
  const userToken = props.userToken;

  const [games, setGames] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCollection = async () => {
      if (!userToken) {
        return;
      }

      setIsLoading(true);

      try {
        const response = await axios.get(
          "http://localhost:3000/user/collection",
          {
            headers: {
              Authorization: "Bearer " + userToken,
            },
          },
        );

        let gameIds = [];
        if (response.data && response.data.gamescollection) {
          gameIds = response.data.gamescollection;
        }

        const requests = [];
        for (let i = 0; i < gameIds.length; i++) {
          requests.push(axios.get("http://localhost:3000/games/" + gameIds[i]));
        }

        const responses = await Promise.all(requests);
        const loadedGames = [];

        for (let i = 0; i < responses.length; i++) {
          if (responses[i] && responses[i].data) {
            loadedGames.push(responses[i].data);
          }
        }

        setGames(loadedGames);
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

    fetchCollection();
  }, [userToken]);

  const handleRemoveGame = async (gameId) => {
    try {
      await axios.post(
        "http://localhost:3000/user/collection",
        {
          gameId: Number(gameId),
        },
        {
          headers: {
            Authorization: "Bearer " + userToken,
          },
        },
      );

      const updatedGames = [];
      for (let i = 0; i < games.length; i++) {
        if (Number(games[i].id) !== Number(gameId)) {
          updatedGames.push(games[i]);
        }
      }
      setGames(updatedGames);
    } catch (error) {
      if (error.response) {
        console.log(error.response.data.message);
      } else {
        console.log(error.message);
      }
    }
  };

  if (!userToken) {
    return <Navigate to="/login" />;
  }

  if (isLoading) {
    return (
      <main className="container collection-main">
        <p className="collection-status">Loading...</p>
      </main>
    );
  }

  return (
    <main className="container collection-main">
      <h1 className="collection-title">My Collection</h1>

      {games.length === 0 ? (
        <p className="collection-status">Your collection is empty.</p>
      ) : (
        <section className="collection-list">
          {games.map((game) => {
            return (
              <div key={game.id} className="collection-card-wrapper">
                <GameCard game={game} />
                <button
                  type="button"
                  className="collection-remove-badge"
                  onClick={() => {
                    handleRemoveGame(game.id);
                  }}
                >
                  ×
                </button>
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default Collection;
