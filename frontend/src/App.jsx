
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import ExploreBooks from "./pages/ExploreBooks";
import BookDetails from "./pages/BookDetails";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Wishlist from "./pages/Wishlist";
import Library from "./pages/Library";
import ReadBook from "./pages/ReadBook";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import AdminLogin from "./pages/AdminLogin";
import RoleSelection from "./pages/RoleSelection";
import AdminSignup from "./pages/AdminSignup";
import AdminDashboard from "./pages/AdminDashboard";
import ManageUsers from "./pages/ManageUsers";
import ManageBooks from "./pages/ManageBooks";
import AdminForgotPassword from "./pages/AdminForgotPassword";




export default function App() {
  return (
    <>
      <Navbar />

      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/choose-login" element={<RoleSelection />} />
        <Route path="/choose-signup" element={<RoleSelection />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/admin/signup" element={<AdminSignup />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />

        
{/* User protected pages */}
<Route element={<ProtectedRoute />}>
  <Route path="/explore" element={<ExploreBooks />} />
  <Route path="/book-details/:id" element={<BookDetails />} />
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/wishlist" element={<Wishlist />} />
  <Route path="/library" element={<Library />} />
  <Route path="/read-book/:id" element={<ReadBook />} />
</Route>

{/* Admin pages */}
<Route path="/admin/dashboard" element={<AdminDashboard />} />
<Route path="/admin/users" element={<ManageUsers />} />
<Route path="/admin/books" element={<ManageBooks />} />
<Route
  path="/admin-forgot-password"
  element={<AdminForgotPassword />}
/>

        {/* 404 */}
        <Route
          path="*"
          element={
            <main className="page">
              <h1>404 — Page Not Found</h1>
            </main>
          }
        />
      </Routes>

      <Footer />
    </>
  );
}

