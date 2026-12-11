import { useEffect } from "react";
import "./Pagination.css";

function Pagination(props) {
  const page = props.page;
  const setPage = props.setPage;
  const count = props.count;
  const pageSize = props.pageSize ? props.pageSize : 20;

  const numberOfPages = Math.ceil(count / pageSize);

  useEffect(() => {
    if (numberOfPages > 0 && page > numberOfPages) {
      setPage(1);
    }
  }, [page, numberOfPages, setPage]);

  if (!numberOfPages || numberOfPages <= 1) {
    return null;
  }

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

      <span className="pagination-info">
        Page {page} of {numberOfPages}
      </span>
    </div>
  );
}

export default Pagination;
