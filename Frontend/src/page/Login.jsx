import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { useAuth } from "../auth/AuthContext";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { user, login } = useAuth();

  // 🔹 Redirect if already logged in (persist login)
  useEffect(() => {
    if (user) {
      if (user.role === "admin") navigate("/admin");
      else if (user.role === "staff") navigate("/staff");
      else navigate("/user");
    }
  }, [user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // 🔹 Fake login (replace with backend later)
    const fakeResponse = {
      username,
      role:
        username === "admin"
          ? "admin"
          : username === "staff"
          ? "staff"
          : "user",
    };

    login(fakeResponse);

    // 🔹 Redirect based on role
    if (fakeResponse.role === "admin") navigate("/admin");
    else if (fakeResponse.role === "staff") navigate("/staff");
    else navigate("/user");

    setLoading(false);
  };

  return (
    <div
      style={{
        backgroundImage:
          'url("https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=1200")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
        position: "relative",
      }}
    >
      {/* Dark Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
        }}
      ></div>

      {/* Content */}
      <div
        className="d-flex align-items-center justify-content-center"
        style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}
      >
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-6 col-lg-5">
              <div className="text-center mb-5">
                <h1 className="display-4 fw-bold text-white">🌱 Bloom Haven</h1>
                <p className="text-white fw-bold">
                  Manage your garden effortlessly
                </p>
              </div>

              <div className="card shadow-lg border-0">
                <div className="card-body p-5">
                  <h2
                    className="text-center fw-bold mb-4"
                    style={{ color: "#225635" }}
                  >
                    Login
                  </h2>

                  {error && (
                    <div className="alert alert-danger">{error}</div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label fw-semibold">
                        Username
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-semibold">
                        Password
                      </label>
                      <input
                        type="password"
                        className="form-control form-control-lg"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn btn-lg w-100"
                      style={{
                        background:
                          "linear-gradient(135deg, #4ade80, #22c55e)",
                        color: "white",
                      }}
                    >
                      {loading ? "Logging in..." : "Login"}
                    </button>
                  </form>

                  <hr className="my-4" />

                  <p className="text-center mb-0">
                    Don’t have an account?{" "}
                    <Link
                      to="/signup"
                      className="fw-semibold"
                      style={{ color: "#22c55e" }}
                    >
                      Sign up here
                    </Link>
                  </p>
                </div>
              </div>

              <p className="text-center text-white mt-4 small">
                © 2026 Bloom Haven. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
