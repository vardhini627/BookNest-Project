
import { Link, useLocation } from "react-router-dom";

export default function RoleSelection() {
  const location = useLocation();

  const isLogin = location.pathname === "/choose-login";

  return (
    <main className="form-page">
      <div className="form-card role-selection">
        <h1>{isLogin ? "Login As" : "Register As"}</h1>
        <p>
          {isLogin
            ? "Choose your account type to continue."
            : "Choose your account type to create an account."}
        </p>

        <Link
          className="btn"
          to={isLogin ? "/login" : "/signup"}
        >
          {isLogin ? "User Login" : "User Signup"}
        </Link>

        <Link
          className="btn"
          to={isLogin ? "/admin/login" : "/admin/signup"}
        >
          {isLogin ? "Admin Login" : "Admin Signup"}
        </Link>

        <Link to="/" className="back-link">
          Back to Home
        </Link>
      </div>
    </main>
  );
}

