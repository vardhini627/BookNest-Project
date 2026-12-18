
import os
from dotenv import load_dotenv

load_dotenv()
from flask import Flask, jsonify, request, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import mysql.connector
from cmail import send_mail

import random
from datetime import datetime, timedelta
# ==========================================
# FLASK CONFIGURATION
# ==========================================

app = Flask(__name__)

# Set these environment variables before running the backend.
app.secret_key = os.environ.get("FLASK_SECRET_KEY")

if not app.secret_key:
    raise RuntimeError("FLASK_SECRET_KEY is missing from .env")

app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_HTTPONLY"] = True

CORS(
    app,
    supports_credentials=True,
    origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ]
)


# ==========================================
# MYSQL DATABASE CONNECTION
# ==========================================

def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password=os.environ.get("DB_PASSWORD"),
        database="booknest_db"
    )

# ==========================================
# HOME AND DATABASE TEST
# ==========================================

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "success",
        "message": "Welcome to BookNest Backend!"
    })


@app.route("/test-db", methods=["GET"])
def test_db():
    connection = None

    try:
        connection = get_db_connection()

        return jsonify({
            "status": "success",
            "message": "MySQL Database Connected Successfully!"
        }), 200

    except Exception as e:
        print("Database Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Database connection failed"
        }), 500

    finally:
        if connection and connection.is_connected():
            connection.close()


# ==========================================
# USER BOOK APIs
# ==========================================

@app.route("/books", methods=["GET"])
def get_books():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT * FROM books")
        books = cursor.fetchall()

        return jsonify({
            "status": "success",
            "books": books
        }), 200

    except Exception as e:
        print("Books Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Unable to fetch books"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/books/<int:book_id>", methods=["GET"])
def get_book(book_id):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM books WHERE id = %s",
            (book_id,)
        )

        book = cursor.fetchone()

        if not book:
            return jsonify({
                "status": "failed",
                "message": "Book not found"
            }), 404

        return jsonify({
            "status": "success",
            "book": book
        }), 200

    except Exception as e:
        print("Book Details Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Unable to fetch book details"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# ==========================================
# USER SIGNUP
# ==========================================

@app.route("/signup", methods=["POST"])
def signup():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        name = data.get("name", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")
        address = data.get("address", "").strip()
        phone = data.get("phone", "").strip()
        gender = data.get("gender", "").strip()

        if not all([name, email, password, address, phone, gender]):
            return jsonify({
                "status": "failed",
                "message": "All fields are required"
            }), 400

        if len(password) < 6:
            return jsonify({
                "status": "failed",
                "message": "Password must contain at least 6 characters"
            }), 400

        if not phone.isdigit() or len(phone) != 10:
            return jsonify({
                "status": "failed",
                "message": "Enter a valid 10-digit phone number"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT id FROM users WHERE email = %s",
            (email,)
        )

        if cursor.fetchone():
            return jsonify({
                "status": "failed",
                "message": "Email already registered"
            }), 409

        hashed_password = generate_password_hash(password)

        cursor.execute("""
            INSERT INTO users
            (name, email, password, address, phone, gender)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (
            name,
            email,
            hashed_password,
            address,
            phone,
            gender
        ))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Account created successfully!"
        }), 201

    except Exception as e:
        if connection:
            connection.rollback()

        print("Signup Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Unable to create account"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# ==========================================
# USER LOGIN
# ==========================================

@app.route("/login", methods=["POST"])
def login():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return jsonify({
                "status": "failed",
                "message": "Email and password are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM users WHERE email = %s",
            (email,)
        )

        user = cursor.fetchone()

        if not user:
            return jsonify({
                "status": "failed",
                "message": "User not found"
            }), 404

        if not check_password_hash(user["password"], password):
            return jsonify({
                "status": "failed",
                "message": "Invalid password"
            }), 401

        session.clear()
        session["user_id"] = user["id"]
        session["user_name"] = user["name"]

        return jsonify({
            "status": "success",
            "message": "Login successful!",
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"]
            }
        }), 200

    except Exception as e:
        print("Login Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Login failed"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# ==========================================
# USER CHECK LOGIN AND LOGOUT
# ==========================================

@app.route("/check-login", methods=["GET"])
def check_login():
    if "user_id" in session:
        return jsonify({
            "status": "success",
            "logged_in": True,
            "user": {
                "id": session["user_id"],
                "name": session.get("user_name")
            }
        }), 200

    return jsonify({
        "status": "failed",
        "logged_in": False,
        "message": "User not logged in"
    }), 401


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()

    return jsonify({
        "status": "success",
        "message": "Logged out successfully!"
    }), 200


# ==========================================
# USER WISHLIST APIs
# ==========================================

@app.route("/wishlist", methods=["POST"])
def add_to_wishlist():
    if "user_id" not in session:
        return jsonify({
            "status": "failed",
            "message": "Please login first"
        }), 401

    data = request.get_json() or {}
    book_id = data.get("book_id")

    if not book_id:
        return jsonify({
            "status": "failed",
            "message": "Book ID is required"
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO wishlist (user_id, book_id)
            VALUES (%s, %s)
        """, (session["user_id"], book_id))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Book added to wishlist successfully!"
        }), 201

    except mysql.connector.IntegrityError:
        return jsonify({
            "status": "failed",
            "message": "Book is already in your wishlist"
        }), 409

    except Exception as e:
        print("Wishlist Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Unable to add book to wishlist"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/wishlist", methods=["GET"])
def get_wishlist():
    if "user_id" not in session:
        return jsonify({
            "status": "failed",
            "message": "Please login first"
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT books.*
            FROM wishlist
            JOIN books ON wishlist.book_id = books.id
            WHERE wishlist.user_id = %s
        """, (session["user_id"],))

        books = cursor.fetchall()

        return jsonify({
            "status": "success",
            "books": books
        }), 200

    except Exception as e:
        print("Get Wishlist Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Unable to fetch wishlist"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/wishlist/<int:book_id>", methods=["DELETE"])
def remove_from_wishlist(book_id):
    if "user_id" not in session:
        return jsonify({
            "status": "failed",
            "message": "Please login first"
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            DELETE FROM wishlist
            WHERE user_id = %s AND book_id = %s
        """, (session["user_id"], book_id))

        connection.commit()

        if cursor.rowcount == 0:
            return jsonify({
                "status": "failed",
                "message": "Book not found in wishlist"
            }), 404

        return jsonify({
            "status": "success",
            "message": "Book removed from wishlist!"
        }), 200

    except Exception as e:
        print("Remove Wishlist Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Unable to remove book"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# ==========================================
# USER LIBRARY APIs
# ==========================================

@app.route("/library", methods=["POST"])
def add_to_library():
    if "user_id" not in session:
        return jsonify({
            "status": "failed",
            "message": "Please login first"
        }), 401

    data = request.get_json() or {}
    book_id = data.get("book_id")

    if not book_id:
        return jsonify({
            "status": "failed",
            "message": "Book ID is required"
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO library (user_id, book_id)
            VALUES (%s, %s)
        """, (session["user_id"], book_id))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Book added to My Library successfully!"
        }), 201

    except mysql.connector.IntegrityError:
        return jsonify({
            "status": "failed",
            "message": "Book is already in your library"
        }), 409

    except Exception as e:
        print("Library Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Unable to add book to library"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/library", methods=["GET"])
def get_library():
    if "user_id" not in session:
        return jsonify({
            "status": "failed",
            "message": "Please login first"
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT books.*
            FROM library
            JOIN books ON library.book_id = books.id
            WHERE library.user_id = %s
            ORDER BY library.added_at DESC
        """, (session["user_id"],))

        books = cursor.fetchall()

        return jsonify({
            "status": "success",
            "books": books
        }), 200

    except Exception as e:
        print("Get Library Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Unable to fetch library"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/library/<int:book_id>", methods=["DELETE"])
def remove_from_library(book_id):
    if "user_id" not in session:
        return jsonify({
            "status": "failed",
            "message": "Please login first"
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            DELETE FROM library
            WHERE user_id = %s AND book_id = %s
        """, (session["user_id"], book_id))

        connection.commit()

        if cursor.rowcount == 0:
            return jsonify({
                "status": "failed",
                "message": "Book not found in library"
            }), 404

        return jsonify({
            "status": "success",
            "message": "Book removed from library!"
        }), 200

    except Exception as e:
        print("Remove Library Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Unable to remove book"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# ==========================================
# USER DASHBOARD
# ==========================================

@app.route("/dashboard", methods=["GET"])
def dashboard():
    if "user_id" not in session:
        return jsonify({
            "status": "failed",
            "message": "Please login first"
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        user_id = session["user_id"]

        cursor.execute("""
            SELECT id, name, email
            FROM users
            WHERE id = %s
        """, (user_id,))

        user = cursor.fetchone()

        if not user:
            return jsonify({
                "status": "failed",
                "message": "User not found"
            }), 404

        cursor.execute("""
            SELECT COUNT(*) AS total
            FROM wishlist
            WHERE user_id = %s
        """, (user_id,))

        wishlist_count = cursor.fetchone()["total"]

        cursor.execute("""
            SELECT COUNT(*) AS total
            FROM library
            WHERE user_id = %s
        """, (user_id,))

        library_count = cursor.fetchone()["total"]

        cursor.execute("""
            SELECT books.*, library.added_at
            FROM library
            JOIN books ON library.book_id = books.id
            WHERE library.user_id = %s
            ORDER BY library.added_at DESC
            LIMIT 5
        """, (user_id,))

        recent_books = cursor.fetchall()

        return jsonify({
            "status": "success",
            "user": user,
            "wishlist_count": wishlist_count,
            "library_count": library_count,
            "recent_books": recent_books
        }), 200

    except Exception as e:
        print("Dashboard Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Unable to load dashboard"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# ==========================================
# CONTACT API
# ==========================================

@app.route("/contact", methods=["POST"])
def contact():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        name = data.get("name", "").strip()
        email = data.get("email", "").strip()
        message = data.get("message", "").strip()

        if not name or not email or not message:
            return jsonify({
                "status": "failed",
                "message": "All fields are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO contact_messages (name, email, message)
            VALUES (%s, %s, %s)
        """, (name, email, message))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Your message has been sent successfully"
        }), 201

    except Exception as e:
        print("Contact Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Unable to send your message"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# ==========================================
# ADMIN SIGNUP
# ==========================================

@app.route("/admin/signup", methods=["POST"])
def admin_signup():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        name = data.get("name", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not name or not email or not password:
            return jsonify({
                "status": "failed",
                "message": "All fields are required"
            }), 400

        if len(password) < 8:
            return jsonify({
                "status": "failed",
                "message": "Password must contain at least 8 characters"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT id FROM admins WHERE email = %s",
            (email,)
        )

        if cursor.fetchone():
            return jsonify({
                "status": "failed",
                "message": "Admin email already registered"
            }), 409

        hashed_password = generate_password_hash(password)

        cursor.execute("""
            INSERT INTO admins (name, email, password)
            VALUES (%s, %s, %s)
        """, (name, email, hashed_password))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Admin registered successfully"
        }), 201

    except Exception as e:
        if connection:
            connection.rollback()

        print("Admin Signup Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Admin registration failed"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# ==========================================
# ADMIN LOGIN
# ==========================================

@app.route("/admin/login", methods=["POST"])
def admin_login():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return jsonify({
                "status": "failed",
                "message": "Email and password are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM admins WHERE email = %s",
            (email,)
        )

        admin = cursor.fetchone()

        if not admin:
            return jsonify({
                "status": "failed",
                "message": "Admin not found"
            }), 404

        if not check_password_hash(admin["password"], password):
            return jsonify({
                "status": "failed",
                "message": "Invalid password"
            }), 401

        session.clear()
        session["admin_id"] = admin["id"]
        session["admin_name"] = admin["name"]

        return jsonify({
            "status": "success",
            "message": "Admin login successful!",
            "admin": {
                "id": admin["id"],
                "name": admin["name"],
                "email": admin["email"]
            }
        }), 200

    except Exception as e:
        print("Admin Login Error:", e)

        return jsonify({
            "status": "failed",
            "message": "Admin login failed"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# ==========================================
# ADMIN CHECK LOGIN AND LOGOUT
# ==========================================

@app.route("/admin/check-login", methods=["GET"])
def admin_check_login():
    if "admin_id" in session:
        return jsonify({
            "logged_in": True,
            "admin_id": session["admin_id"],
            "admin_name": session.get("admin_name")
        }), 200

    return jsonify({
        "logged_in": False
    }), 200


@app.route("/admin/logout", methods=["POST"])
def admin_logout():
    session.clear()

    return jsonify({
        "status": "success",
        "message": "Admin logged out successfully"
    }), 200


# ==========================================
# ADMIN DASHBOARD STATISTICS
# ==========================================


@app.route("/admin/dashboard-stats", methods=["GET"])
def admin_dashboard_stats():
    if "admin_id" not in session:
        return jsonify({
            "message": "Admin login required"
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT COUNT(*) AS total_users FROM users")
        users = cursor.fetchone()

        cursor.execute("SELECT COUNT(*) AS total_books FROM books")
        books = cursor.fetchone()

        return jsonify({
            "total_users": users["total_users"],
            "total_books": books["total_books"]
        }), 200

    except Exception as e:
        print("Admin Dashboard Error:", e)
        return jsonify({
            "message": "Unable to fetch dashboard statistics"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()



@app.route("/admin/users/<int:user_id>", methods=["DELETE"])
def admin_delete_user(user_id):
    if "admin_id" not in session:
        return jsonify({
            "message": "Admin login required"
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "DELETE FROM wishlist WHERE user_id = %s",
            (user_id,)
        )

        cursor.execute(
            "DELETE FROM library WHERE user_id = %s",
            (user_id,)
        )

        cursor.execute(
            "DELETE FROM users WHERE id = %s",
            (user_id,)
        )

        if cursor.rowcount == 0:
            connection.rollback()

            return jsonify({
                "message": "User not found"
            }), 404

        connection.commit()

        return jsonify({
            "message": "User deleted successfully"
        }), 200

    except Exception as e:
        if connection:
            connection.rollback()

        print("Delete User Error:", e)

        return jsonify({
            "message": "Unable to delete user"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# ==========================================
# ADMIN MANAGE BOOKS
# ==========================================

# GET: Fetch all books for the admin
@app.route("/admin/books", methods=["GET"])
def admin_get_books():
    if "admin_id" not in session:
        return jsonify({
            "message": "Admin login required"
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, title, author, category, rating,
                   readers, description, image
            FROM books
            ORDER BY id DESC
        """)

        books = cursor.fetchall()

        return jsonify(books), 200

    except Exception as e:
        print("Admin Get Books Error:", e)

        return jsonify({
            "message": "Unable to fetch books"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# POST: Add a new book
@app.route("/admin/books", methods=["POST"])
def admin_add_book():
    if "admin_id" not in session:
        return jsonify({
            "message": "Admin login required"
        }), 401

    data = request.get_json() or {}

    title = data.get("title", "").strip()
    author = data.get("author", "").strip()
    category = data.get("category", "").strip()
    rating = data.get("rating", 0)
    readers = data.get("readers", 0)
    description = data.get("description", "")
    image = data.get("image", "")

    if not title or not author or not category:
        return jsonify({
            "message": "Title, author and category are required"
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO books
            (title, author, category, rating, readers, description, image)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, (
            title,
            author,
            category,
            rating,
            readers,
            description,
            image
        ))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Book added successfully"
        }), 201

    except Exception as e:
        if connection:
            connection.rollback()

        print("Admin Add Book Error:", e)

        return jsonify({
            "message": "Unable to add book"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()



# ==========================================
# ADMIN GET ALL USERS
# ==========================================

@app.route("/admin/users", methods=["GET"])
def admin_get_users():
    if "admin_id" not in session:
        return jsonify({
            "message": "Admin login required"
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, name, email, phone, address, gender, created_at
            FROM users
            ORDER BY id DESC
        """)

        users = cursor.fetchall()

        return jsonify(users), 200

    except Exception as e:
        print("Admin Get Users Error:", e)

        return jsonify({
            "message": "Unable to fetch users"
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/admin/books/<int:book_id>", methods=["DELETE"])
def admin_delete_book(book_id):
    if "admin_id" not in session:
        return jsonify({"message": "Admin login required"}), 401

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute(
            "DELETE FROM books WHERE id = %s",
            (book_id,)
        )

        if cursor.rowcount == 0:
            return jsonify({"message": "Book not found"}), 404

        conn.commit()
        return jsonify({"message": "Book deleted successfully"}), 200

    except Exception as e:
        conn.rollback()
        print("Admin Delete Book Error:", e)
        return jsonify({"message": "Failed to delete book"}), 500

    finally:
        cursor.close()
        conn.close()


# ADMIN UPDATE BOOK
@app.route("/admin/books/<int:book_id>", methods=["PUT"])
def admin_update_book(book_id):
    if "admin_id" not in session:
        return jsonify({"message": "Admin login required"}), 401

    data = request.get_json()

    title = data.get("title")
    author = data.get("author")
    category = data.get("category")
    rating = data.get("rating", 0)
    readers = data.get("readers", 0)
    description = data.get("description", "")
    image = data.get("image", "")

    if not title or not author:
        return jsonify({
            "message": "Title and author are required"
        }), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("""
            UPDATE books
            SET title = %s,
                author = %s,
                category = %s,
                rating = %s,
                readers = %s,
                description = %s,
                image = %s
            WHERE id = %s
        """, (
            title, author, category, rating,
            readers, description, image, book_id
        ))

        if cursor.rowcount == 0:
            cursor.execute(
                "SELECT id FROM books WHERE id = %s",
                (book_id,)
            )

            if not cursor.fetchone():
                return jsonify({"message": "Book not found"}), 404

        conn.commit()

        return jsonify({
            "message": "Book updated successfully!"
        }), 200

    except Exception as e:
        conn.rollback()
        print("Admin Update Book Error:", e)
        return jsonify({
            "message": "Unable to update book"
        }), 500

    finally:
        cursor.close()
        conn.close()


@app.route("/admin/forgot-password", methods=["POST"])
def admin_forgot_password():
    try:
        data = request.get_json()
        email = data.get("email")

        if not email:
            return jsonify({"message": "Email is required"}), 400

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            "SELECT id FROM admins WHERE email = %s",
            (email,)
        )
        admin = cursor.fetchone()

        if not admin:
            cursor.close()
            conn.close()
            return jsonify({
                "message": "If the admin email exists, an OTP will be sent."
            }), 200

        otp = str(random.randint(100000, 999999))
        otp_hash = generate_password_hash(otp)
        expiry = datetime.now() + timedelta(minutes=5)

        cursor.execute("""
            INSERT INTO admin_password_resets
            (admin_id, otp_hash, expires_at, is_verified)
            VALUES (%s, %s, %s, FALSE)
        """, (admin["id"], otp_hash, expiry))

        conn.commit()

        cursor.close()
        conn.close()

        email_sent = send_mail(
            email,
            "BookNest Admin Password Reset OTP",
            f"Your BookNest OTP is {otp}. It expires in 5 minutes."
        )

        if not email_sent:
            return jsonify({"message": "Email sending failed"}), 500

        return jsonify({"message": "OTP sent successfully"}), 200

    except Exception as e:
        print("FORGOT PASSWORD ERROR:", repr(e))
        return jsonify({"message": "Internal server error"}), 500


@app.route("/admin/verify-otp", methods=["POST"])
def admin_verify_otp():
    data = request.get_json()

    email = data.get("email")
    otp = data.get("otp")

    if not email or not otp:
        return jsonify({"message": "Email and OTP are required"}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT apr.id, apr.otp_hash, apr.expires_at, apr.is_verified
        FROM admin_password_resets apr
        JOIN admins a ON apr.admin_id = a.id
        WHERE a.email = %s
        ORDER BY apr.id DESC
        LIMIT 1
    """, (email,))

    reset = cursor.fetchone()

    if not reset:
        cursor.close()
        conn.close()
        return jsonify({"message": "Invalid OTP"}), 400

    if reset["expires_at"] < datetime.now():
        cursor.close()
        conn.close()
        return jsonify({"message": "OTP expired. Please request a new one."}), 400

    if not check_password_hash(reset["otp_hash"], otp):
        cursor.close()
        conn.close()
        return jsonify({"message": "Invalid OTP"}), 400

    cursor.execute("""
        UPDATE admin_password_resets
        SET is_verified = TRUE
        WHERE id = %s
    """, (reset["id"],))

    conn.commit()

    cursor.close()
    conn.close()

    return jsonify({"message": "OTP verified successfully"}), 200

@app.route("/admin/reset-password", methods=["POST"])
def admin_reset_password():
    data = request.get_json()

    email = data.get("email")
    new_password = data.get("new_password")

    if not email or not new_password:
        return jsonify({"message": "Email and new password are required"}), 400

    if len(new_password) < 8:
        return jsonify({"message": "Password must contain at least 8 characters"}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT apr.id, apr.admin_id, apr.expires_at, apr.is_verified
        FROM admin_password_resets apr
        JOIN admins a ON apr.admin_id = a.id
        WHERE a.email = %s
        ORDER BY apr.id DESC
        LIMIT 1
    """, (email,))

    reset = cursor.fetchone()

    if not reset or not reset["is_verified"]:
        cursor.close()
        conn.close()
        return jsonify({"message": "Please verify OTP first"}), 400

    if reset["expires_at"] < datetime.now():
        cursor.close()
        conn.close()
        return jsonify({"message": "OTP expired. Please request a new one."}), 400

    hashed_password = generate_password_hash(new_password)

    cursor.execute("""
        UPDATE admins
        SET password = %s
        WHERE id = %s
    """, (hashed_password, reset["admin_id"]))

    cursor.execute("""
        DELETE FROM admin_password_resets
        WHERE admin_id = %s
    """, (reset["admin_id"],))

    conn.commit()

    cursor.close()
    conn.close()

    return jsonify({"message": "Admin password reset successfully"}), 200



# ==========================================
# RUN FLASK SERVER
# ==========================================

if __name__ == "__main__":
    app.run(debug=True)
