
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

import {
  BookOpen,
  Users,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  UserRound,
  LibraryBig
} from "lucide-react";

function AdminDashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(false);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalBooks, setTotalBooks] = useState(0);

  // FETCH DASHBOARD STATISTICS
  const fetchDashboardStats = useCallback(async () => {
    setStatsLoading(true);

    try {
      const response = await api.get("/admin/dashboard-stats");

      setTotalUsers(response.data.total_users);
      setTotalBooks(response.data.total_books);
    } catch (error) {
      console.log("Dashboard stats error:", error);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // CHECK ADMIN LOGIN
  useEffect(() => {
    let isMounted = true;

    async function verifyAdmin() {
      try {
        const response = await api.get("/admin/check-login");

        if (!isMounted) return;

        if (response.data.logged_in) {
          setAdmin({
            id: response.data.admin_id,
            name: response.data.admin_name
          });

          await fetchDashboardStats();
        } else {
          navigate("/admin/login");
        }
      } catch (error) {
        console.log("Admin login check error:", error);

        if (isMounted) {
          navigate("/admin/login");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    verifyAdmin();

    return () => {
      isMounted = false;
    };
  }, [navigate, fetchDashboardStats]);

  // ADMIN LOGOUT
  async function handleLogout() {
    try {
      await api.post("/admin/logout", {});
      navigate("/admin/login");
    } catch {
      alert("Unable to logout. Please try again.");
    }
  }

  if (loading) {
    return <h2>Loading Admin Dashboard...</h2>;
  }

  if (!admin) {
    return null;
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="admin-brand">
          <BookOpen size={30} />
          <div>
            <h1>BookNest</h1>
            <span>Admin Panel</span>
          </div>
        </div>

        <button onClick={handleLogout} className="admin-logout-btn">
          <LogOut size={18} />
          Logout
        </button>
      </div>

      <div className="admin-welcome">
        <div>
          <span className="admin-subtitle">ADMINISTRATION</span>
          <h2>Welcome back, {admin.name}!</h2>
          <p>
            Manage your BookNest Digital Library from one place.
          </p>
        </div>

        <div className="admin-welcome-icon">
          <LayoutDashboard size={55} />
        </div>
      </div>

      <div className="admin-section-heading">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Here is what's happening in your library.</p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={fetchDashboardStats}
          disabled={statsLoading}
        >
          <RefreshCw
            size={16}
            className={statsLoading ? "admin-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="admin-cards">
        <div
          className="admin-stat-card users-stat"
          onClick={() => navigate("/admin/users")}
        >
          <div className="admin-stat-top">
            <div className="admin-stat-icon">
              <Users size={27} />
            </div>
            <span>Registered Users</span>
          </div>

          <h2>{totalUsers}</h2>
          <p>Total registered users</p>

          <span className="admin-card-link">
            View Users →
          </span>
        </div>

        <div
          className="admin-stat-card books-stat"
          onClick={() => navigate("/admin/books")}
        >
          <div className="admin-stat-top">
            <div className="admin-stat-icon">
              <BookOpen size={27} />
            </div>
            <span>Available Books</span>
          </div>

          <h2>{totalBooks}</h2>
          <p>Total books in your library</p>

          <span className="admin-card-link">
            Manage Books →
          </span>
        </div>
      </div>

      <div className="admin-section-heading quick-heading">
        <div>
          <h2>Quick Actions</h2>
          <p>Manage your digital library easily.</p>
        </div>
      </div>

      <div className="admin-quick-actions">
        <div
          className="admin-action-card"
          onClick={() => navigate("/admin/users")}
        >
          <UserRound size={28} />
          <div>
            <h3>Manage Users</h3>
            <p>View and manage registered users.</p>
          </div>
        </div>

        <div
          className="admin-action-card"
          onClick={() => navigate("/admin/books")}
        >
          <LibraryBig size={28} />
          <div>
            <h3>Manage Books</h3>
            <p>Add, edit and delete books.</p>
          </div>
        </div>
      </div>

      <div className="admin-footer">
        <p>© 2026 BookNest Digital Library. Admin Panel.</p>
      </div>
    </div>
  );
}

export default AdminDashboard;
