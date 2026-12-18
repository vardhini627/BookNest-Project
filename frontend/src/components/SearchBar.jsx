
import { Search, X } from "lucide-react";

export default function SearchBar({ search, setSearch }) {
  return (
    <>
      <style>{`
        .search-bar-container {
          display: flex;
          align-items: center;
          max-width: 500px;
          width: 100%;
          margin: 20px auto;
          padding: 0 15px;
          border: 1px solid #ddd;
          border-radius: 30px;
          background: #fff;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
        }

        .search-icon {
          color: #777;
          flex-shrink: 0;
        }

        .search-input {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          padding: 13px 12px;
          font-size: 15px;
          background: transparent;
        }

        .clear-search {
          border: none;
          background: transparent;
          cursor: pointer;
          color: #777;
          display: flex;
          align-items: center;
        }

        .clear-search:hover {
          color: #5b3cc4;
        }

        .search-bar-container:focus-within {
          border-color: #5b3cc4;
          box-shadow: 0 0 0 3px rgba(91,60,196,0.12);
        }
      `}</style>

      <div className="search-bar-container">
        <Search size={20} className="search-icon" />

        <input
          type="text"
          className="search-input"
          placeholder="Search books by title, author or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {search && (
          <button
            className="clear-search"
            onClick={() => setSearch("")}
            type="button"
            aria-label="Clear search"
          >
            <X size={18} />
          </button>
        )}
      </div>
    </>
  );
}
