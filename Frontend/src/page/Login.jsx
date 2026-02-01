import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";


      
const Login = () => {
  {/* Navbar */}
      <nav className="navbar navbar-expand-lg bg-white navbar-light sticky-top p-0">
        <Link
          to="/"
          className="navbar-brand d-flex align-items-center px-4 px-lg-5"
        >
          <img src="/img/bloom.JPG" alt="Logo" style={{ height: "60px" }} />
          <h1 className="m-0 ms-2">Bloom Haven</h1>
        </Link>

        <button
          className="navbar-toggler me-4"
          data-bs-toggle="collapse"
          data-bs-target="#navbarCollapse"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarCollapse">
          <div className="navbar-nav ms-auto p-4 p-lg-0">
                            <Link to="/" className="nav-item nav-link active">Home</Link>
                            <Link to="/about" className="nav-item nav-link">About</Link>
                            <Link to="/services" className="nav-item nav-link">Services</Link>
                            <Link to="/packages" className="nav-item nav-link">Packages</Link>
                            <Link to="/contact" className="nav-item nav-link">Contact</Link>
                            <Link to="/project" className="nav-item nav-link">Project</Link>
                            <Link to="/login" className="nav-item nav-link">Login</Link>
                          </div>
          
          <Link
            to="/contact"
            className="btn btn-success py-3 px-lg-3 rounded-0 d-none d-lg-block"
          >
            Get A Quote <i className="fa fa-arrow-right ms-3"></i>
          </Link>
        </div>
      </nav>

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [animate, setAnimate] = useState(false);

  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setAnimate(true);
    if (user) {
      navigate(`/${user.role}`);
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    let role = "user";
    if (username === "admin") role = "admin";
    else if (username === "staff") role = "staff";

    if (password !== "123") {
      setError("Invalid credentials");
      setLoading(false);
      return;
    }

    await login({ username, role });
    setLoading(false);
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('/img/login-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div
        className="card p-4 shadow-lg"
        style={{
          width: "360px",
          borderRadius: "14px",
          backgroundColor: "rgba(255,255,255,0.95)",
          transform: animate ? "translateY(0)" : "translateY(40px)",
          opacity: animate ? 1 : 0,
          transition: "all 0.8s ease",
        }}
      >
        <h3 className="text-center mb-2 fw-bold">Login</h3>
        <p className="text-center text-muted mb-4">
          Landscape & Green Asset Management
        </p>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <input
            className="form-control mb-3"
            placeholder="Username (admin / staff / user)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <input
            type="password"
            className="form-control mb-3"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            className="btn btn-success w-100"
            disabled={loading}
            style={{
              transition: "0.3s",
            }}
            onMouseOver={(e) =>
              (e.target.style.transform = "scale(1.03)")
            }
            onMouseOut={(e) =>
              (e.target.style.transform = "scale(1)")
            }
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* <div className="text-center mt-3">
          <small className="text-muted">
            Demo Password: <b>123</b>
          </small>
        </div> */}

        <p className="text-center mt-3 mb-0">
          Don’t have an account? <Link to="/signup">Signup</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
