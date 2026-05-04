import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { apiUrl } from "../utils/apiBase";
import { validateLoginIdentifier, validatePassword } from "../utils/authValidation";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({ ...form, [name]: value });
    setError("");
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const nextFieldErrors = {
      username: validateLoginIdentifier(form.username),
      password: validatePassword(form.password, { minLength: 1 }),
    };

    setFieldErrors(nextFieldErrors);

    if (nextFieldErrors.username || nextFieldErrors.password) {
      return;
    }

    const username = String(form.username || "").trim();
    const password = String(form.password || "");

    // Admin and staff must authenticate via backend so JWT token is issued.

    /* =========================
        USER LOGIN (Dhvani)
    ========================== */
    if (username === "dhvani" && password === "dhvani123") {
      const user = {
        name: "Dhvani Panchal",
        email: "dhvani@gmail.com",
        phone: "9876543210",
        username: "dhvani",
        role: "user",
      };

      login(user, { accessToken: "", refreshToken: "" });
      navigate("/user");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(apiUrl("/login"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Invalid username or password");
      }

      const apiUser = result.user;
      const resolvedRole = String(apiUser.role || apiUser.userType || "user").toLowerCase();

      if (!result.accessToken) {
        throw new Error("Login succeeded but token is missing. Please contact support.");
      }

      const currentUser = {
        id: apiUser.id,
        name: apiUser.name,
        username: apiUser.username,
        email: apiUser.email,
        role: resolvedRole,
      };

      login(currentUser, {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken || "",
      });

      if (currentUser.role === "admin") {
        navigate("/admin");
      } else if (currentUser.role === "staff") {
        navigate("/staff");
      } else {
        navigate("/user");
      }
    } catch (err) {
      const message =
        String(err?.message || "").toLowerCase().includes("failed to fetch")
          ? "Server connection failed. Please start backend server and try again."
          : err.message || "Login failed";
      setError(message);
    } finally {
      setLoading(false);
    }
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
              placeholder="Username or Email"
              className="form-control mb-3"
              autoComplete="username"
              value={form.username}
              onChange={handleChange}
            />
            {fieldErrors.username && (
              <small className="text-danger d-block mb-2">{fieldErrors.username}</small>
            )}

            <label className="form-label fw-semibold">Password</label>
            <input
              type="password"
              name="password"
              placeholder="Password"
              className="form-control mb-3"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
            />
            {fieldErrors.password && (
              <small className="text-danger d-block mb-2">{fieldErrors.password}</small>
            )}

            <button
              className="btn btn-success w-100 fw-bold py-2 shadow-sm mt-2"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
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