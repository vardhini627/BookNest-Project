import { useEffect, useState } from "react";
import api from "../services/api";
import BookCard from "../components/BookCard";
import SearchBar from "../components/SearchBar";

function ExploreBooks() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchBooks() {
      try {
        const response = await api.get("/books");
        setBooks(response.data.books);
      } catch (err) {
        console.error("Error fetching books:", err);
        setError("Unable to load books.");
      } finally {
        setLoading(false);
      }
    }

    fetchBooks();
  }, []);

  const filteredBooks = books.filter((book) =>
    `${book.title} ${book.author} ${book.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="explore-books-page">
      <h1>Explore Books</h1>

      <p className="explore-description">
        Discover your next favourite book.
      </p>

      <SearchBar
        search={search}
        setSearch={setSearch}
      />

      {loading ? (
        <p>Loading books...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <>
          <div className="book-grid">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
              />
            ))}
          </div>

          {filteredBooks.length === 0 && (
            <p>No books found.</p>
          )}
        </>
      )}
    </div>
  );
}

export default ExploreBooks;
