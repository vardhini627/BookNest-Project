
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Trash2,
  RefreshCw
} from "lucide-react";
import api from "../services/api";

function ManageUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // FETCH USERS
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/users");
      setUsers(response.data);
    } catch (err) {
      console.log("Fetch users error:", err);

      if (err.response?.status === 401) {
        navigate("/admin/login");
      } else {
        setError("Unable to fetch users");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // INITIAL LOAD
  useEffect(() => {
    let isMounted = true;

    async function loadUsers() {
      try {
        const response = await api.get("/admin/users");

        if (isMounted) {
          setUsers(response.data);
          setError("");
        }
      } catch (err) {
        console.log("Fetch users error:", err);

        if (isMounted) {
          if (err.response?.status === 401) {
            navigate("/admin/login");
          } else {
            setError("Unable to fetch users");
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  // DELETE USER
  async function deleteUser(userId, userName) {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${userName}?`
    );

    if (!confirmDelete) return;

    setMessage("");
    setError("");
    setDeletingId(userId);

    try {
      const response = await api.delete(`/admin/users/${userId}`);

      setUsers((previousUsers) =>
        previousUsers.filter((user) => user.id !== userId)
      );

      setMessage(
        response.data.message || "User deleted successfully!"
      );
    } catch (err) {
      console.log("Delete user error:", err);

      setError(
        err.response?.data?.message || "Unable to delete user"
      );
    } finally {
      setDeletingId(null);
    }
  }

  // FORMAT DATE
  function formatDate(date) {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString("en-IN");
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
          <Users size={25} />
          User Management
        </h2>

        <p>Total Registered Users: {users.length}</p>

        <button className="btn" onClick={fetchUsers}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {message && (
        <p className="admin-success-message">{message}</p>
      )}

      {error && (
        <p className="admin-error-message">{error}</p>
      )}

      {loading ? (
        <h3>Loading users...</h3>
      ) : users.length === 0 ? (
        <p>No registered users found.</p>
      ) : (
        <div className="admin-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Gender</th>
                <th>Registered Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.phone || "-"}</td>
                  <td>{user.address || "-"}</td>
                  <td>{user.gender || "-"}</td>
                  <td>{formatDate(user.created_at)}</td>

                  <td>
                    <button
                      className="delete-btn"
                      disabled={deletingId === user.id}
                      onClick={() =>
                        deleteUser(user.id, user.name)
                      }
                    >
                      <Trash2 size={16} />

                      {deletingId === user.id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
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

export default ManageUsers;
