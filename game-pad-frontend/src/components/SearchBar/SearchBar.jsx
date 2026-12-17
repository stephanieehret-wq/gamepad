import "./SearchBar.css";

// Barre de recherche pour filtrer les jeux par nom
function SearchBar(props) {
  return (
    <div className="search-bar">
      {/* Champ contrôlé : sa valeur vient de props.search et met à jour la recherche à chaque frappe */}
      <input
        type="text"
        className="search-input"
        placeholder="Search for a game..."
        value={props.search}
        onChange={(event) => {
          props.onSearchChange(event.target.value);
        }}
      />
    </div>
  );
}

export default SearchBar;
