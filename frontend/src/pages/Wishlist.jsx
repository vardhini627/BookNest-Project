
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function Wishlist() {
  const [savedBooks, setSavedBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWishlist() {
      try {
        const response = await api.get("/wishlist");
        setSavedBooks(response.data.books || []);
      } catch (error) {
        console.error("Error fetching wishlist:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchWishlist();
  }, []);

  async function removeBook(id) {
    try {
      const response = await api.delete(`/wishlist/${id}`);

      setSavedBooks((prev) =>
        prev.filter((book) => book.id !== id)
      );

      alert(response.data.message || "Book removed from wishlist!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to remove book."
      );
    }
  }

  if (loading) {
    return <main className="page">Loading wishlist...</main>;
  }

  return (
    <main className="page">
      <h1>My Wishlist</h1>
      <p>Books you want to read later.</p>

      {savedBooks.length === 0 ? (
        <p>
          Your wishlist is empty.{" "}
          <Link to="/explore">Explore books</Link>
        </p>
      ) : (
        <div className="book-grid">
          {savedBooks.map((book) => (
            <article className="book-card" key={book.id}>
              <img src={book.image} alt={book.title} />

              <h3>{book.title}</h3>
              <p>{book.author}</p>

              <Link to={`/book-details/${book.id}`}>
                View Details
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
