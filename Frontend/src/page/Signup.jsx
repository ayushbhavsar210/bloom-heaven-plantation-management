import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { apiUrl } from "../utils/apiBase";
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validateOtp,
  validatePassword,
  validatePhone,
  validatePincode,
  validateUsername,
} from "../utils/authValidation";

const Signup = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    gender: "",
    address: "",
    pincode: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [message, setMessage] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpSentToEmail, setOtpSentToEmail] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;

    setMessage("");
    setSuccess("");

    if (name === "email" && otpSent && value !== otpSentToEmail) {
      setOtpSent(false);
      setEnteredOtp("");
      setOtpSentToEmail("");
    }

    setForm({ ...form, [name]: value });
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateRegistrationForm = () => {
    const nextErrors = {
      name: validateFullName(form.name),
      username: validateUsername(form.username),
      email: validateEmail(form.email),
      phone: validatePhone(form.phone),
      pincode: validatePincode(form.pincode),
      password: validatePassword(form.password, { strong: true, minLength: 8 }),
      confirmPassword: validateConfirmPassword(form.password, form.confirmPassword),
    };

    if (form.gender && !["male", "female", "other"].includes(form.gender)) {
      nextErrors.gender = "Please select a valid gender option";
    }

    setFieldErrors(nextErrors);
    return nextErrors;
  };

  const validateOtpForm = () => {
    const nextErrors = {
      otp: validateOtp(enteredOtp),
    };

    setFieldErrors(nextErrors);
    return nextErrors;
  };

  const handleGenerateOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    setSuccess("");

    const nextErrors = validateRegistrationForm();

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    const { name, username, email, phone, password } = form;

    try {
      setOtpLoading(true);
      const response = await fetch(apiUrl("/request-otp"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          username,
          email,
          phone,
          gender: form.gender || null,
          address: form.address || null,
          pincode: form.pincode || null,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to send OTP");
      }

      setOtpSent(true);
      setOtpSentToEmail(email);
      setEnteredOtp("");
      setSuccess("OTP sent to your email successfully! Please check your inbox.");
    } catch (error) {
      const errorMsg =
        String(error?.message || "").toLowerCase().includes("failed to fetch")
          ? "Server connection failed. Please start backend server and try again."
          : error.message || "Unable to send OTP right now";
      setMessage(errorMsg);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    const { email } = form;

    if (!otpSent) {
      setMessage("Please generate OTP first");
      return;
    }

    if (email !== otpSentToEmail) {
      setMessage("Email changed after OTP generation. Please generate OTP again");
      return;
    }

    const nextErrors = validateOtpForm();

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(apiUrl("/verify-otp"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp: enteredOtp,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "OTP verification failed");
      }

      setSuccess("Registration successful! Redirecting to login...");
      setForm({
        name: "",
        username: "",
        email: "",
        phone: "",
        gender: "",
        address: "",
        pincode: "",
        password: "",
        confirmPassword: "",
      });
      setEnteredOtp("");
      setOtpSent(false);
      setOtpSentToEmail("");
      setFieldErrors({});

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      const message =
        String(error?.message || "").toLowerCase().includes("failed to fetch")
          ? "Server connection failed. Please start backend server and try again."
          : error.message || "Unable to register right now";
      setMessage(message);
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
          minHeight: "calc(100vh - 150px)",
          padding: "48px 18px",
        }}
      >
        <div
          className="card p-4 p-md-5 shadow-lg"
          style={{
            width: "100%",
            maxWidth: "560px",
            borderRadius: "20px",
            backgroundColor: "rgba(255,255,255,0.96)",
            border: "1px solid rgba(255,255,255,0.45)",
          }}
        >
          <h3 className="text-center mb-1 fw-bold">
            Bloom Heaven Registration
          </h3>
          <p className="text-center text-muted mb-4">
            Create your account with email verification
          </p>

          <form onSubmit={otpSent ? handleRegister : handleGenerateOtp}>
            {!otpSent ? (
              <>
                <label className="form-label fw-semibold">Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter Full Name"
                  className="form-control mb-3"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                />
                {fieldErrors.name && (
                  <small className="text-danger d-block mb-2">{fieldErrors.name}</small>
                )}

                <label className="form-label fw-semibold">Username</label>
                <input
                  type="text"
                  name="username"
                  placeholder="Enter Username"
                  className="form-control mb-3"
                  autoComplete="username"
                  value={form.username}
                  onChange={handleChange}
                />
                {fieldErrors.username && (
                  <small className="text-danger d-block mb-2">{fieldErrors.username}</small>
                )}

                <label className="form-label fw-semibold">Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter Email"
                  className="form-control mb-3"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                />
                {fieldErrors.email && (
                  <small className="text-danger d-block mb-2">{fieldErrors.email}</small>
                )}

                <label className="form-label fw-semibold">Phone No</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter 10 digit phone number"
                  className="form-control mb-3"
                  inputMode="numeric"
                  maxLength="10"
                  value={form.phone}
                  onChange={handleChange}
                />
                {fieldErrors.phone && (
                  <small className="text-danger d-block mb-2">{fieldErrors.phone}</small>
                )}

                <label className="form-label fw-semibold">Gender (Optional)</label>
                <select
                  name="gender"
                  className="form-control mb-3"
                  value={form.gender}
                  onChange={handleChange}
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>

                <label className="form-label fw-semibold">Address (Optional)</label>
                <input
                  type="text"
                  name="address"
                  placeholder="Enter Address"
                  className="form-control mb-3"
                  value={form.address}
                  onChange={handleChange}
                />

                <label className="form-label fw-semibold">Pincode (Optional)</label>
                <input
                  type="text"
                  name="pincode"
                  placeholder="Enter Pincode"
                  className="form-control mb-3"
                  inputMode="numeric"
                  maxLength="6"
                  value={form.pincode}
                  onChange={handleChange}
                />
                {fieldErrors.pincode && (
                  <small className="text-danger d-block mb-2">{fieldErrors.pincode}</small>
                )}

                <label className="form-label fw-semibold">Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter Password (8+ chars with uppercase, lowercase, number, special char)"
                  className="form-control mb-3"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                />
                {fieldErrors.password && (
                  <small className="text-danger d-block mb-2">{fieldErrors.password}</small>
                )}

                <label className="form-label fw-semibold">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Re-enter Password"
                  className="form-control mb-4"
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                />
                {fieldErrors.confirmPassword && (
                  <small className="text-danger d-block mb-2">{fieldErrors.confirmPassword}</small>
                )}

                <button
                  className="btn btn-success w-100 fw-bold py-2"
                  type="submit"
                  disabled={otpLoading}
                >
                  {otpLoading ? "Sending OTP..." : "Send OTP to Email"}
                </button>
              </>
            ) : (
              <>
                <div className="alert alert-info mb-4">
                  <small>
                    <strong>OTP sent to:</strong> {otpSentToEmail}
                  </small>
                </div>

                <label className="form-label fw-semibold">Enter OTP</label>
                <input
                  type="text"
                  placeholder="Enter 6 digit OTP"
                  className="form-control mb-3"
                  maxLength="6"
                  inputMode="numeric"
                  value={enteredOtp}
                  onChange={(e) => {
                    setMessage("");
                    setSuccess("");
                    setEnteredOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setFieldErrors((prev) => ({ ...prev, otp: "" }));
                  }}
                />
                {fieldErrors.otp && (
                  <small className="text-danger d-block mb-2">{fieldErrors.otp}</small>
                )}

                <p className="text-center text-muted small mb-3">
                  OTP will expire in 5 minutes
                </p>

                <button
                  className="btn btn-success w-100 fw-bold py-2"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Verifying..." : "Verify & Complete Registration"}
                </button>

                <button
                  className="btn btn-outline-secondary w-100 fw-semibold mt-2"
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setEnteredOtp("");
                    setOtpSentToEmail("");
                    setMessage("");
                    setSuccess("");
                  }}
                >
                  Change Email
                </button>
              </>
            )}
          </form>

          {message && (
            <div className="alert alert-danger mt-3" role="alert">
              {message}
            </div>
          )}

          {success && (
            <div className="alert alert-success mt-3" role="alert">
              {success}
            </div>
          )}

          <p className="text-center mt-3">
            Already have an account?{" "}
            <Link to="/login" className="text-success fw-bold">
              Login
            </Link>
          </p>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Signup;