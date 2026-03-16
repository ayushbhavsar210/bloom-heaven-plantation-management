import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const Signup = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "user",
  });

  const [generatedOTP, setGeneratedOTP] = useState("");
  const [enteredOTP, setEnteredOTP] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // OTP Generator
  const generateOTP = () => {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOTP(otp);
    setOtpSent(true);

    alert("OTP Sent: " + otp);
  };

  // Generate User ID
  const generateUserId = (role) => {
    const prefix = role === "staff" ? "STF" : "USR";
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return prefix + randomNum;
  };

  // Generate Password
  const generatePassword = () => {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#";
    let password = "";
    for (let i = 0; i < 8; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  const handleRegister = (e) => {
    e.preventDefault();

    if (enteredOTP !== generatedOTP) {
      setMessage("Invalid OTP");
      return;
    }

    const userId = generateUserId(form.role);
    const autoPassword = generatePassword();

    const newUser = {
      ...form,
      userId,
      password: autoPassword,
      status: "active",
    };

    const existingUsers =
      JSON.parse(localStorage.getItem("greenUsers")) || [];

    existingUsers.push(newUser);
    localStorage.setItem("greenUsers", JSON.stringify(existingUsers));

    alert(`
Registration Successful!

User ID: ${userId}
Password: ${autoPassword}

Please login with your credentials.
    `);

    navigate("/login");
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
            width: "420px",
            borderRadius: "15px",
            backgroundColor: "rgba(255,255,255,0.95)",
          }}
        >
          <h3 className="text-center mb-3 fw-bold">
            Bloom Heaven Registration
          </h3>

          <form onSubmit={handleRegister}>
            <label className="form-label fw-semibold">Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter Full Name"
              className="form-control mb-3"
              onChange={handleChange}
            />

            <label className="form-label fw-semibold">Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter Email"
              className="form-control mb-3"
              onChange={handleChange}
            />

            <label className="form-label fw-semibold">Phone</label>
            <input
              type="text"
              name="phone"
              placeholder="Enter Phone Number"
              className="form-control mb-3"
              onChange={handleChange}
            />

            <label className="form-label fw-semibold">Select Role</label>
            <select
              name="role"
              className="form-control mb-3"
              onChange={handleChange}
            >
              <option value="user">User</option>
              <option value="staff">Staff</option>
            </select>

            {!otpSent ? (
              <button
                type="button"
                className="btn btn-primary w-100 fw-bold py-2"
                onClick={generateOTP}
              >
                Generate OTP
              </button>
            ) : (
              <>
                <label className="form-label fw-semibold mt-3">
                  Enter OTP
                </label>
                <input
                  type="text"
                  className="form-control mb-3"
                  placeholder="Enter OTP"
                  onChange={(e) => setEnteredOTP(e.target.value)}
                />

                <button className="btn btn-success w-100 fw-bold py-2">
                  Verify & Register
                </button>
              </>
            )}
          </form>

          {message && (
            <div className="alert alert-danger mt-3">{message}</div>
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