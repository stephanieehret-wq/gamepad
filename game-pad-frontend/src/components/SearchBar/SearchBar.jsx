import "./SearchBar.css";

function SearchBar(props) {
  return (
    <div className="search-bar">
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
