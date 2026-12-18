
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";

export default function BookDetails() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBook() {
      setLoading(true);

      try {
        const response = await api.get(`/books/${id}`);
        setBook(response.data.book);
      } catch (error) {
        console.error("Error fetching book:", error);
        setBook(null);
      } finally {
        setLoading(false);
      }
    }

    fetchBook();
  }, [id]);

  async function addToWishlist() {
    try {
      const response = await api.post("/wishlist", {
        book_id: Number(id)
      });

      alert(response.data.message || "Added to your wishlist!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to add book to wishlist."
      );
    }
  }

  async function addToLibrary() {
    try {
      const response = await api.post("/library", {
        book_id: Number(id)
      });

      alert(response.data.message || "Added to My Library!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to add book to library."
      );
    }
  }

  if (loading) {
    return <main className="page">Loading book details...</main>;
  }

  if (!book) {
    return (
      <main className="page">
        <h2>Book not found.</h2>
        <Link to="/explore">Explore Books</Link>
      </main>
    );
  }

  return (
    <main className="page detail">
      <img src={book.image} alt={book.title} />

      <div>
        <h1>{book.title}</h1>
        <h3>By {book.author}</h3>

        <p className="book-rating">
          <span>★</span> {book.rating} / 5
        </p>

        <p className="book-readers">
          👥 {book.readers.toLocaleString()} readers
        </p>

        <p>Category: {book.category}</p>
        <p>{book.description}</p>

        <button className="btn" onClick={addToWishlist}>
          Add to Wishlist
        </button>

        <button className="btn secondary" onClick={addToLibrary}>
          Add to Library
        </button>

        <p>
          <Link to={`/read-book/${book.id}`}>
            Read Book
          </Link>
        </p>
      </div>
    </main>
  );
}
