
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function Library() {
  const [libraryBooks, setLibraryBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLibrary() {
      try {
        const response = await api.get("/library");
        setLibraryBooks(response.data.books || []);
      } catch (error) {
        console.error("Error fetching library:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchLibrary();
  }, []);

  async function removeBook(id) {
    try {
      const response = await api.delete(`/library/${id}`);

      setLibraryBooks((prev) =>
        prev.filter((book) => book.id !== id)
      );

      alert(response.data.message || "Book removed from library!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to remove book"
      );
    }
  }

  if (loading) {
    return <main className="page">Loading library...</main>;
  }

  return (
    <main className="page">
      <h1>My Library</h1>
      <p>Your personal collection of books.</p>

      {libraryBooks.length === 0 ? (
        <p>
          Your library is empty. <Link to="/explore">Find a book</Link>
        </p>
      ) : (
        <div className="book-grid">
          {libraryBooks.map((book) => (
            <article className="book-card" key={book.id}>
              <img src={book.image} alt={book.title} />
              <h3>{book.title}</h3>
              <p>{book.author}</p>

              <Link to={`/read-book/${book.id}`}>
                Read Book
              </Link>

              <button
                className="btn danger"
                onClick={() => removeBook(book.id)}
              >
                Remove
              </button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
