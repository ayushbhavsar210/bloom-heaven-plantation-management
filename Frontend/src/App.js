import { Routes, Route } from "react-router-dom";

/* Public Pages */
import Home from "./page/Home";
import About from "./page/About";
import Services from "./page/Services";
import Project from "./page/Project";
import Contact from "./page/Contact";
import Login from "./page/Login";
import Signup from "./page/Signup";

/* Admin */
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import ManageUsers from "./admin/ManageUsers";
import ManageStaff from "./admin/ManageStaff";
import AdminSettings from "./admin/AdminSettings";
// Make sure these are created and imported
import Order from "./admin/Order"; 
import Reports from "./admin/Reports";

/* Staff */
import StaffLayout from "./staff/StaffLayout";
import StaffDashboard from "./staff/StaffDashboard";

/* User */
import UserDashboard from "./user/UserDashboard";

/* Auth */
import ProtectedRoute from "./auth/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* ================= PUBLIC ROUTES ================= */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/services" element={<Services />} />
      <Route path="/project" element={<Project />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* ================= ADMIN ROUTES (FIXED) ================= */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} /> 
        <Route path="staff" element={<ManageStaff />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="order" element={<Order />} />
        <Route path="reports" element={<Reports />} />
      </Route>

      {/* ================= STAFF ROUTES ================= */}
      <Route
        path="/staff"
        element={
          <ProtectedRoute role="staff">
            <StaffLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StaffDashboard />} />
      </Route>

      {/* ================= USER ROUTES ================= */}
      <Route
        path="/user"
        element={
          <ProtectedRoute role="user">
            <UserDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;