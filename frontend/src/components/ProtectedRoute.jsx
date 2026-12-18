
import { useState, useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../services/api";

export default function ProtectedRoute() {
  const [isLoggedIn, setIsLoggedIn] = useState(null);

  useEffect(() => {
    async function checkLogin() {
      try {
        const response = await api.get("/check-login");
        setIsLoggedIn(response.data.logged_in);
      } catch (error) {
        console.error("Login check failed:", error);
        setIsLoggedIn(false);
      }
    }

    checkLogin();
  }, []);

  if (isLoggedIn === null) {
    return <main className="page">Checking authentication...</main>;
  }

  return isLoggedIn ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace />
  );
}
