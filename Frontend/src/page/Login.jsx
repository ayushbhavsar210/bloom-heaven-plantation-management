import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "user",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    const { username, password, role } = form;

    if (!username || !password) {
      setError("Please enter username and password");
      return;
    }

    /* =========================
        ADMIN LOGIN
    ========================== */
    if (
      username === "admin" &&
      password === "admin123" &&
      role === "admin"
    ) {
      const adminUser = {
        username: "admin",
        role: "admin",
      };

      login(adminUser);
      navigate("/admin");
      return;
    }

    /* =========================
        STAFF LOGIN
    ========================== */
    if (
      username === "staff" &&
      password === "staff123" &&
      role === "staff"
    ) {
      const staffUser = {
        username: "staff",
        role: "staff",
      };

      login(staffUser);
      navigate("/staff");
      return;
    }

    /* =========================
        USER LOGIN (Dhvani)
    ========================== */
    if (
      username === "dhvani" &&
      password === "dhvani123" &&
      role === "user"
    ) {
      const user = {
        name: "Dhvani Panchal",
        email: "dhvani@gmail.com",
        phone: "9876543210",
        username: "dhvani",
        role: "user",
      };

      login(user);
      localStorage.setItem("gardenUser", JSON.stringify(user));
      navigate("/user");
      return;
    }

    // ❌ If none matched
    setError("Invalid username, password or role");
  };

  return (
    <>
      <Topbar />
      <Navbar />

      <div
        className="d-flex justify-content-center align-items-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('/img/login-bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          minHeight: "calc(105vh - 150px)",
          padding: "40px 0",
        }}
      >
        <div
          className="card p-4 shadow-lg"
          style={{
            width: "400px",
            borderRadius: "15px",
            backgroundColor: "rgba(255,255,255,0.95)",
          }}
        >
          <h3 className="text-center mb-3 fw-bold">
            Bloom Heaven Login
          </h3>

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleLogin}>
            <label className="form-label fw-semibold">Username</label>
            <input
              type="text"
              name="username"
              placeholder="Username"
              className="form-control mb-3"
              onChange={handleChange}
            />

            <label className="form-label fw-semibold">Password</label>
            <input
              type="password"
              name="password"
              placeholder="Password"
              className="form-control mb-3"
              onChange={handleChange}
            />

            <label className="form-label fw-semibold">Select Role</label>
            <select
              name="role"
              className="form-control mb-4"
              onChange={handleChange}
            >
              <option value="user">User Login</option>
              <option value="staff">Staff Login</option>
              <option value="admin">Admin Login</option>
            </select>

            <button className="btn btn-success w-100 fw-bold py-2 shadow-sm">
              Login
            </button>
          </form>

          <p className="text-center mt-3">
            Don’t have an account?{" "}
            <Link to="/signup" className="text-success fw-bold">
              Register
            </Link>
          </p>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Login;