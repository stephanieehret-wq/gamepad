import "./Filters.css";

// Composant des filtres (plateforme, genre et tri)
function Filters(props) {
  const platform = props.platform;
  const setPlatform = props.setPlatform;
  const genre = props.genre;
  const setGenre = props.setGenre;
  const sortBy = props.sortBy;
  const setSortBy = props.setSortBy;
  const setPage = props.setPage;

  // Quand on choisit une plateforme, on met à jour l'état et on revient à la page 1
  const handlePlatformChange = (event) => {
    setPlatform(event.target.value);
    if (setPage) {
      setPage(1);
    }
  };

  // Quand on choisit un genre, on met à jour l'état et on revient à la page 1
  const handleGenreChange = (event) => {
    setGenre(event.target.value);
    if (setPage) {
      setPage(1);
    }
  };

  // Quand on change le tri, on met à jour l'état et on revient à la page 1
  const handleSortChange = (event) => {
    setSortBy(event.target.value);
    if (setPage) {
      setPage(1);
    }
  };

  // Bouton pour valider les filtres et revenir à la première page
  const handleApplyFilters = () => {
    if (setPage) {
      setPage(1);
    }
  };

  return (
    <div className="filters">
      {/* Filtres de gauche : plateforme et genre */}
      <div className="filters-left">
        <select
          className="filters-select"
          value={platform}
          onChange={handlePlatformChange}
          aria-label="Filter by platform"
        >
          <option value="">Platform: All</option>
          <option value="4">Platform: PC</option>
          <option value="187">Platform: PlayStation 5</option>
          <option value="18">Platform: PlayStation 4</option>
          <option value="1">Platform: Xbox One</option>
          <option value="7">Platform: Nintendo Switch</option>
        </select>

        <select
          className="filters-select"
          value={genre}
          onChange={handleGenreChange}
          aria-label="Filter by type"
        >
          <option value="">Type: All</option>
          <option value="action">Type: Action</option>
          <option value="adventure">Type: Adventure</option>
          <option value="rpg">Type: RPG</option>
          <option value="shooter">Type: Shooter</option>
          <option value="indie">Type: Indie</option>
        </select>
      </div>

      {/* Filtres de droite : ordre de tri et bouton de validation */}
      <div className="filters-right">
        <select
          className="filters-select"
          value={sortBy}
          onChange={handleSortChange}
          aria-label="Sort games"
        >
          <option value="">Sort by : Default</option>
          <option value="-rating">Sort by : Rating</option>
          <option value="-released">Sort by : Release date</option>
          <option value="name">Sort by : Name</option>
        </select>

        <button
          type="button"
          className="filters-submit-btn"
          onClick={handleApplyFilters}
        >
          Go Filters !
        </button>
      </div>
    </div>
  );
}

export default Filters;
