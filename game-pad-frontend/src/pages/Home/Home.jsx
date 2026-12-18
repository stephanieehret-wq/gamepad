import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { ThemeContext } from "../../context/ThemeContext";
import SearchBar from "../../components/SearchBar/SearchBar";
import Filters from "../../components/Filters/Filters";
import GameCard from "../../components/GameCard/GameCard";
import Pagination from "../../components/Pagination/Pagination";
import "./Home.css";
import logo from "../../assets/GamePadLogo.png";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
// Page d'accueil : recherche de jeux, filtres, tri, liste en cartes et pagination
function Home(props) {
  const { theme } = useContext(ThemeContext);

  const [games, setGames] = useState([]);
  const [count, setCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [platform, setPlatform] = useState("");
  const [genre, setGenre] = useState("");
  const [sortBy, setSortBy] = useState("");

  const pageSize = 20;

  // Lance la requête vers le backend avec un léger délai (300 ms) quand les critères changent
  useEffect(() => {
    const timeout = setTimeout(() => {
      const fetchGames = async () => {
        setIsLoading(true);

        try {
          // On prépare les paramètres possibles de la requête
          const filters = [
            { key: "page", value: page },
            { key: "page_size", value: pageSize },
            { key: "search", value: search },
            { key: "platforms", value: platform },
            { key: "genres", value: genre },
            { key: "ordering", value: sortBy },
          ];

          // On ne garde que les filtres qui ont une valeur non vide
          const body = {};
          for (let i = 0; i < filters.length; i++) {
            const item = filters[i];
            if (item.value) {
              body[item.key] = item.value;
            }
          }
          console.log(API_URL);
          const response = await axios.post(`${API_URL}/games`, body);

          if (response.data && response.data.results) {
            setGames(response.data.results);
            if (response.data.count) {
              setCount(response.data.count);
            } else {
              setCount(0);
            }
          } else {
            setGames([]);
            setCount(0);
          }

          setIsLoading(false);
        } catch (error) {
          if (
            error.response &&
            error.response.data &&
            error.response.data.message
          ) {
            console.log(error.response.data.message);
          } else {
            console.log(error.message);
          }
          setIsLoading(false);
        }
      };
      fetchGames();
    }, 300);

    // Annule le timer précédent si l'utilisateur change encore un critère avant 300 ms
    return () => clearTimeout(timeout);
  }, [page, platform, genre, search, sortBy]);

  // Adapte le titre de section selon qu'une recherche est en cours ou non
  let sectionTitle = "Most Relevance Games";
  if (search.trim() !== "") {
    sectionTitle = 'Search result for "' + search.trim() + '"';
  }

  return (
    <main className={`container home-main ${theme}`}>
      {/* Grand logo GamePad en haut de l'accueil */}
      <h1 className="home-title">
        <img src={logo} alt="Gamepad logo" className="home-title-logo" />
      </h1>

      {/* Barre de recherche */}
      <SearchBar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
      />

      {/* Affiche le sous-titre quand il n'y a pas de recherche, et les filtres dès qu'on cherche */}
      {search.trim() === "" ? (
        <p className="home-subtitle">Search 240,000+ games</p>
      ) : (
        <Filters
          platform={platform}
          setPlatform={setPlatform}
          genre={genre}
          setGenre={setGenre}
          sortBy={sortBy}
          setSortBy={setSortBy}
          setPage={setPage}
        />
      )}

      {/* Chargement initial ou liste des résultats et pagination */}
      {isLoading && games.length === 0 ? (
        <p className="home-status">Loading...</p>
      ) : (
        <section>
          <h2 className="home-section-title">{sectionTitle}</h2>
          <p className="home-results-count">{count} games</p>
          {games.length === 0 ? (
            <p className="home-status">No games found.</p>
          ) : (
            <div className="games-list">
              {games.map((game) => {
                return <GameCard key={game.id} game={game} />;
              })}
            </div>
          )}

          <Pagination
            count={count}
            page={page}
            setPage={setPage}
            pageSize={pageSize}
          />
        </section>
      )}
    </main>
  );
}

export default Home;
