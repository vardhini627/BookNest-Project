
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  RefreshCw,
  Plus,
  X,
  Trash2,
  Edit
} from "lucide-react";
import api from "../services/api";

function ManageBooks() {
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const initialForm = {
    title: "",
    author: "",
    category: "",
    rating: "0",
    readers: "0",
    description: "",
    image: ""
  };

  const [formData, setFormData] = useState(initialForm);

  // FETCH BOOKS
  const fetchBooks = useCallback(async () => {
    setLoading(true);

    try {
      const response = await api.get("/admin/books");
      setBooks(response.data);
      setError("");
    } catch (err) {
      console.log("Fetch books error:", err);

      if (err.response?.status === 401) {
        navigate("/admin/login");
      } else {
        setError("Unable to fetch books");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let isMounted = true;

    async function loadBooks() {
      try {
        const response = await api.get("/admin/books");

        if (isMounted) {
          setBooks(response.data);
          setError("");
        }
      } catch (err) {
        console.log("Fetch books error:", err);

        if (isMounted) {
          if (err.response?.status === 401) {
            navigate("/admin/login");
          } else {
            setError("Unable to fetch books");
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadBooks();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  // FORM CHANGE
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  // OPEN ADD FORM
  function openAddForm() {
    setFormData(initialForm);
    setIsEditing(false);
    setEditingId(null);
    setShowForm(true);
    setMessage("");
    setError("");
  }

  // EDIT BOOK
  function handleEditBook(book) {
    setFormData({
      title: book.title || "",
      author: book.author || "",
      category: book.category || "",
      rating: book.rating ?? "0",
      readers: book.readers ?? "0",
      description: book.description || "",
      image: book.image || ""
    });

    setEditingId(book.id);
    setIsEditing(true);
    setShowForm(true);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // ADD OR UPDATE BOOK
  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setError("");
    setSaving(true);

    const payload = {
      ...formData,
      rating: Number(formData.rating),
      readers: Number(formData.readers)
    };

    try {
      if (isEditing) {
        const response = await api.put(
          `/admin/books/${editingId}`,
          payload
        );

        setMessage(
          response.data.message || "Book updated successfully!"
        );
      } else {
        const response = await api.post(
          "/admin/books",
          payload
        );

        setMessage(
          response.data.message || "Book added successfully!"
        );
      }

      setFormData(initialForm);
      setShowForm(false);
      setIsEditing(false);
      setEditingId(null);

      await fetchBooks();
    } catch (err) {
      console.log("Save book error:", err);

      setError(
        err.response?.data?.message ||
        (isEditing
          ? "Unable to update book"
          : "Unable to add book")
      );
    } finally {
      setSaving(false);
    }
  }

  // DELETE BOOK
  async function handleDeleteBook(bookId, bookTitle) {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${bookTitle}"?`
    );

    if (!confirmDelete) return;

    setMessage("");
    setError("");
    setDeletingId(bookId);

    try {
      const response = await api.delete(
        `/admin/books/${bookId}`
      );

      setMessage(
        response.data.message || "Book deleted successfully!"
      );

      await fetchBooks();
    } catch (err) {
      console.log("Delete book error:", err);

      setError(
        err.response?.data?.message || "Unable to delete book"
      );
    } finally {
      setDeletingId(null);
    }
  }

  // CLOSE FORM
  function closeForm() {
    setShowForm(false);
    setIsEditing(false);
    setEditingId(null);
    setFormData(initialForm);
    setError("");
  }

  return (
    <div className="admin-dashboard">
      <button
        className="btn"
        onClick={() => navigate("/admin/dashboard")}
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <div className="admin-welcome">
        <h2>
          <BookOpen size={25} />
          Book Management
        </h2>

        <p>Total Books: {books.length}</p>

        <button className="btn" onClick={fetchBooks}>
          <RefreshCw size={16} />
          Refresh
        </button>

        <button
          className="btn"
          onClick={showForm ? closeForm : openAddForm}
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close Form" : "Add New Book"}
        </button>
      </div>

      {message && (
        <p className="admin-success-message">{message}</p>
      )}

      {error && (
        <p className="admin-error-message">{error}</p>
      )}

      {showForm && (
        <form className="admin-card" onSubmit={handleSubmit}>
          <h3>{isEditing ? "Edit Book" : "Add New Book"}</h3>

          <input
            name="title"
            placeholder="Book Title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <input
            name="author"
            placeholder="Author Name"
            value={formData.author}
            onChange={handleChange}
            required
          />

          <input
            name="category"
            placeholder="Category"
            value={formData.category}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="rating"
            placeholder="Rating"
            min="0"
            max="5"
            step="0.1"
            value={formData.rating}
            onChange={handleChange}
          />

          <input
            type="number"
            name="readers"
            placeholder="Readers"
            min="0"
            value={formData.readers}
            onChange={handleChange}
          />

          <textarea
            name="description"
            placeholder="Book Description"
            value={formData.description}
            onChange={handleChange}
          />

          <input
            name="image"
            placeholder="Book Image URL"
            value={formData.image}
            onChange={handleChange}
          />

          <button
            type="submit"
            className="btn"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : isEditing
                ? "Update Book"
                : "Add Book"}
          </button>

          <button
            type="button"
            className="btn"
            onClick={closeForm}
          >
            Cancel
          </button>
        </form>
      )}

      {loading ? (
        <h3>Loading books...</h3>
      ) : books.length === 0 ? (
        <p>No books found.</p>
      ) : (
        <div className="admin-table-container">
          <table className="users-table books-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Author</th>
                <th>Category</th>
                <th>Rating</th>
                <th>Readers</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {books.map((book) => (
                <tr key={book.id}>
                  <td>{book.id}</td>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.category}</td>
                  <td>{book.rating}</td>
                  <td>{book.readers}</td>

                  <td>
                    <div className="book-action-buttons">
                      <button
                        className="btn book-edit-btn"
                        onClick={() => handleEditBook(book)}
                      >
                        <Edit size={16} />
                        Edit
                      </button>

                      <button
                        className="btn book-delete-btn"
                        disabled={deletingId === book.id}
                        onClick={() =>
                          handleDeleteBook(book.id, book.title)
                        }
                      >
                        <Trash2 size={16} />
                        {deletingId === book.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ManageBooks;
