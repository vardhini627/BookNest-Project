
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";

export default function ReadBook() {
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

  if (loading) {
    return <main className="page">Loading book...</main>;
  }

  if (!book) {
    return (
      <main className="page">
        <h2>Book not found.</h2>
        <Link to="/library">Back to My Library</Link>
      </main>
    );
  }

  return (
    <main className="page reader">
      <p>
        <Link to="/library">← Back to My Library</Link>
      </p>

      <h1>{book.title}</h1>
      <p>Written by {book.author}</p>

      <div className="reader-content">
        <h2>Welcome to your reading space</h2>

        <p>{book.description}</p>

        <p>
          This is a sample reading page for your project.
          You can replace this text with book content that you
          have permission to publish or with your own sample chapter.
        </p>

        <p>
          BookNest helps readers organize their favorite books and
          discover new reading interests.
        </p>
      </div>
    </main>
  );
}
