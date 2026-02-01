import { Routes, Route } from "react-router-dom";

/* Public */
import Home from "./page/Home";
import About from "./page/About";
import Services from "./page/Services";
import Packages from "./page/Packages";
import Project from "./page/Project";
import Contact from "./page/Contact";
import Login from "./page/Login";
import Signup from "./page/Signup";

/* Admin */
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import ManageUsers from "./admin/ManageUsers";
import ManageStaff from "./admin/ManageStaff";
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
      {/* PUBLIC */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/services" element={<Services />} />
      <Route path="/packages" element={<Packages />} />
      <Route path="/project" element={<Project />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* ADMIN */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="staff" element={<ManageStaff />} />
        <Route path="order" element={<Order />} />
        <Route path="reports" element={<Reports />} />
      </Route>

      {/* STAFF */}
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

      {/* USER */}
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
