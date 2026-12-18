
import { Link } from "react-router-dom";
import { Star, BookOpen } from "lucide-react";

export default function BookCard({ book }) {
  return (
    <>
      <style>{`
        .book-card {
          background: #fff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 3px 12px rgba(0,0,0,0.1);
          transition: transform 0.3s ease;
        }

        .book-card:hover {
          transform: translateY(-5px);
        }

        .book-image-link {
          display: block;
        }

        .book-card-image {
          width: 100%;
          height: 230px;
          object-fit: cover;
        }

        .book-card-content {
          padding: 15px;
        }

        .book-card-content h3 {
          font-size: 18px;
          margin-bottom: 8px;
          color: #222;
        }

        .book-author,
        .book-category {
          color: #666;
          font-size: 14px;
          margin-bottom: 7px;
        }

        .book-card-rating {
          display: flex;
          align-items: center;
          gap: 5px;
          margin: 10px 0;
        }

        .book-readers {
          color: #666;
          font-size: 13px;
        }

        .view-book-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          background: #5b3cc4;
          color: white;
          padding: 10px;
          border-radius: 6px;
          text-decoration: none;
          transition: background 0.3s;
        }

        .view-book-btn:hover {
          background: #452b9e;
        }
      `}</style>

      <div className="book-card">
        <Link
          to={`/book-details/${book.id}`}
          className="book-image-link"
        >
          <img
            src={book.image}
            alt={book.title}
            className="book-card-image"
          />
        </Link>

        <div className="book-card-content">
          <h3>{book.title}</h3>

          <p className="book-author">
            By {book.author}
          </p>

          <p className="book-category">
            {book.category}
          </p>

          <div className="book-card-rating">
            <Star size={16} fill="#f5b301" color="#f5b301" />
            <span>{book.rating || "N/A"} / 5</span>
          </div>

          <p className="book-readers">
            👥 {book.readers?.toLocaleString() || 0} readers
          </p>

          <Link
            to={`/book-details/${book.id}`}
            className="view-book-btn"
          >
            <BookOpen size={16} />
            View Details
          </Link>
        </div>
      </div>
    </>
  );
}
