
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import api from "../services/api";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const isAdminPage =
    location.pathname.startsWith("/admin/") ||
    location.pathname === "/admin-forgot-password";

  useEffect(() => {
    async function checkLogin() {
      try {
        const endpoint = isAdminPage
          ? "/admin/check-login"
          : "/check-login";

        const response = await api.get(endpoint);
        setIsLoggedIn(response.data.logged_in);
      } catch {
        setIsLoggedIn(false);
      }
    }

    checkLogin();
  }, [location.pathname, isAdminPage]);

  async function logout() {
    try {
      const endpoint = isAdminPage
        ? "/admin/logout"
        : "/logout";

      await api.post(endpoint, {});

      setIsLoggedIn(false);
      navigate(isAdminPage ? "/admin/login" : "/login");
    } catch {
      alert("Unable to logout. Please try again.");
    }
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <BookOpen size={25} />
        BookNest
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>

        {isAdminPage ? (
          <>
            {isLoggedIn && (
              <>
                <Link to="/admin/dashboard">Admin Dashboard</Link>
                <Link to="/admin/users">Manage Users</Link>
                <Link to="/admin/books">Manage Books</Link>
              </>
            )}
          </>
        ) : (
          <>
            {isLoggedIn && (
              <>
                <Link to="/explore">Explore Books</Link>
                <Link to="/wishlist">Wishlist</Link>
                <Link to="/library">My Library</Link>
                <Link to="/dashboard">Dashboard</Link>
              </>
            )}

            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </>
        )}

        {isLoggedIn ? (
          <button className="btn logout" onClick={logout}>
            Logout
          </button>
        ) : (
          !isAdminPage && (
            <>
              <Link to="/choose-login">Login</Link>
              <Link to="/choose-signup">Sign Up</Link>
            </>
          )
        )}
      </div>
    </nav>
  );
}
