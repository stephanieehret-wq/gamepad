import { useEffect } from "react";
import "./Pagination.css";

// Barre de pagination pour naviguer entre les pages de résultats
function Pagination(props) {
  const page = props.page;
  const setPage = props.setPage;
  const count = props.count;
  // Par défaut, on affiche 20 éléments par page si pageSize n'est pas transmis
  const pageSize = props.pageSize ? props.pageSize : 20;

  // Nombre total de pages arrondi vers le haut
  const numberOfPages = Math.ceil(count / pageSize);

  // Si la page courante dépasse le nombre total de pages (par exemple après un filtre), on revient à la page 1
  useEffect(() => {
    if (numberOfPages > 0 && page > numberOfPages) {
      setPage(1);
    }
  }, [page, numberOfPages, setPage]);

  // Pas besoin d'afficher la pagination s'il n'y a qu'une page ou aucune
  if (!numberOfPages || numberOfPages <= 1) {
    return null;
  }

  // Construit la liste des numéros de pages et des points de suspension à afficher
  const getPageItems = () => {
    const tab = [1];
    const startPage = Math.max(2, page - 1);
    const endPage = Math.min(numberOfPages - 1, page + 1);

    if (startPage > 2) {
      tab.push("dots-left");
    }

    for (let i = startPage; i <= endPage; i++) {
      tab.push(i);
    }

    if (endPage < numberOfPages - 1) {
      tab.push("dots-right");
    }

    tab.push(numberOfPages);
    return tab;
  };

  return (
    <div className="pagination">
      {/* Bouton page précédente */}
      <button
        type="button"
        className="pagination-btn"
        disabled={page <= 1}
        onClick={() => {
          setPage((prev) => prev - 1);
        }}
      >
        {"<"}
      </button>

      {/* Numéros de pages et séparateurs "..." */}
      {getPageItems().map((item, index) => {
        if (item === "dots-left" || item === "dots-right") {
          return (
            <span key={item + "-" + index} className="pagination-dots">
              ...
            </span>
          );
        }

        return (
          <button
            key={item}
            type="button"
            className={
              item === page ? "pagination-btn active-page" : "pagination-btn"
            }
            disabled={item === page}
            onClick={() => {
              setPage(item);
            }}
          >
            {item}
          </button>
        );
      })}

      {/* Bouton page suivante */}
      <button
        type="button"
        className="pagination-btn"
        disabled={page >= numberOfPages}
        onClick={() => {
          setPage((prev) => prev + 1);
        }}
      >
        {">"}
      </button>

      {/* Indication textuelle de la page actuelle */}
      <span className="pagination-info">
        Page {page} of {numberOfPages}
      </span>
    </div>
  );
}

export default Pagination;
