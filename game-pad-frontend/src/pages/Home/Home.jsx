import { useState, useEffect } from "react";
import axios from "axios";
import SearchBar from "../../components/SearchBar/SearchBar";
import Filters from "../../components/Filters/Filters";
import GameCard from "../../components/GameCard/GameCard";
import Pagination from "../../components/Pagination/Pagination";
import "./Home.css";
import logo from "../../assets/GamePadLogo.png";

function Home(props) {
  const [games, setGames] = useState([]);
  const [count, setCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const [platform, setPlatform] = useState("");
  const [genre, setGenre] = useState("");
  const [sortBy, setSortBy] = useState("");

  const pageSize = 20;

  useEffect(() => {
    setTimeout(() => {
      setActiveSearch(search);
      setPage(1);
    }, 300);
  }, [search]);

  useEffect(() => {
    const fetchGames = async () => {
      setIsLoading(true);

      try {
        const filters = [
          { key: "page", value: page },
          { key: "page_size", value: pageSize },
          { key: "search", value: activeSearch },
          { key: "platforms", value: platform },
          { key: "genres", value: genre },
          { key: "ordering", value: sortBy },
        ];

        const body = {};
        for (let i = 0; i < filters.length; i++) {
          const item = filters[i];
          if (item.value) {
            body[item.key] = item.value;
          }
        }

        const response = await axios.post("http://localhost:3000/games", body);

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
  }, [page, activeSearch, platform, genre, sortBy]);

  let sectionTitle = "Most Relevance Games";
  if (activeSearch.trim() !== "") {
    sectionTitle = 'Search result for "' + activeSearch.trim() + '"';
  }

  return (
    <main className="container home-main">
      <h1 className="home-title">
        <img src={logo} alt="Gamepad logo" className="home-title-logo" />
      </h1>

      <SearchBar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
        }}
      />

      {activeSearch.trim() === "" ? (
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
