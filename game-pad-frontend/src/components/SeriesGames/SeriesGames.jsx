import GameCard from "../GameCard/GameCard";
// Affiche jusqu'à 5 jeux liés ou de la même série
function SeriesGames(props) {
  const gameName = props.gameName;
  const seriesGames = props.seriesGames;

  if (!seriesGames || seriesGames.length === 0) {
    return null;
  }

  return (
    <section className="game-detail-section">
      <h2 className="game-detail-section-title">Games like {gameName}</h2>
      <div className="game-detail-series-list">
        {seriesGames.slice(0, 5).map((seriesGame) => {
          return <GameCard key={seriesGame.id} game={seriesGame} />;
        })}
      </div>
    </section>
  );
}

export default SeriesGames;
