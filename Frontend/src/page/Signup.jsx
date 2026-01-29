import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

const Signup = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔹 Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🔹 Validation
  const validate = () => {
    const { username, email, mobile, password, confirmPassword } = form;

    if (!username || !email || !mobile || !password || !confirmPassword) {
      return "All fields are required";
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Enter a valid email address";
    }

    // Mobile number validation (India – 10 digits)
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobile)) {
      return "Enter a valid 10-digit mobile number";
    }

    // Password strength
    if (password.length < 6) {
      return "Password must be at least 6 characters";
    }

    // Confirm password
    if (password !== confirmPassword) {
      return "Passwords do not match";
    }

    return null;
  };

  // 🔹 Submit
  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    // 🔹 Fake signup (replace with backend API)
    setTimeout(() => {
      setLoading(false);
      setSuccess("Account created successfully 🎉");

      // Redirect to login
      setTimeout(() => navigate("/login"), 1500);
    }, 1000);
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
      {/* Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
        }}
      ></div>

      <div
        className="d-flex align-items-center justify-content-center"
        style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}
      >
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-lg border-0">
            <div className="card-body p-5">
              <h2
                className="text-center fw-bold mb-4"
                style={{ color: "#225635" }}
              >
                Create Account
              </h2>

              {error && <div className="alert alert-danger">{error}</div>}
              {success && (
                <div className="alert alert-success">{success}</div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Username */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">Username</label>
                  <input
                    type="text"
                    name="username"
                    className="form-control form-control-lg"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="Your username"
                  />
                </div>

                {/* Email */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">Email</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control form-control-lg"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                  />
                </div>

                {/* Mobile */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    name="mobile"
                    className="form-control form-control-lg"
                    value={form.mobile}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                  />
                </div>

                {/* Password */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">Password</label>
                  <input
                    type="password"
                    name="password"
                    className="form-control form-control-lg"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 6 characters"
                  />
                </div>

                {/* Confirm Password */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-control form-control-lg"
                    value={form.confirmPassword}
                    onChange={handleChange}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-lg w-100"
                  disabled={loading}
                  style={{
                    background:
                      "linear-gradient(135deg, #4ade80, #22c55e)",
                    color: "white",
                  }}
                >
                  {loading ? "Creating account..." : "Sign Up"}
                </button>
              </form>

              <hr className="my-4" />

              <p className="text-center mb-0">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="fw-semibold"
                  style={{ color: "#22c55e" }}
                >
                  Login here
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
  );
};

export default Signup;
