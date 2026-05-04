import React from "react";
import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

function Navbar() {
  const { currentUser, logout } = useAuth();

  const homePath = "/";

  const linkBase = {
    position: "relative",
    fontSize: "16px",
    fontWeight: "600",
    padding: "6px 10px",
    color: "#0f5132",
    textDecoration: "none",
    transition: "0.3s"
  };

  const activeLink = {
    color: "#348E38",
    borderBottom: "3px solid #348E38",
    paddingBottom: "6px"
  };

  return (
    <nav
      className="navbar navbar-expand-lg sticky-top shadow-sm"
      style={{
        backgroundColor: "#ffffff",
        padding: "15px 0",
        borderBottom: "1px solid #e5e5e5"
      }}
    >
      <div className="container-fluid">

        {/* LOGO */}
        <Link
          to={homePath}
          className="navbar-brand d-flex align-items-center px-4"
          style={{ textDecoration: "none" }}
        >
          <img
            src="/img/bloom.JPG"
            alt="Logo"
            style={{ height: "55px", borderRadius: "4px" }}
          />

          <h1
            className="m-0 ms-2"
            style={{
              fontSize: "28px",
              fontWeight: "bold",
              color: "#0f5132",
              letterSpacing: "1px"
            }}
          >
            Bloom Heaven
          </h1>
        </Link>

        {/* MOBILE MENU BUTTON */}
        <button
          className="navbar-toggler me-3"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarCollapse"
          style={{ borderColor: "#0f5132" }}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarCollapse">

          <div
            className="navbar-nav ms-auto align-items-lg-center"
            style={{ gap: "8px", paddingRight: "25px" }}
          >

            <NavLink
              to={homePath}
              end
              style={({ isActive }) =>
                isActive ? { ...linkBase, ...activeLink } : linkBase
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/about"
              style={({ isActive }) =>
                isActive ? { ...linkBase, ...activeLink } : linkBase
              }
            >
              About
            </NavLink>

            <NavLink
              to="/services"
              style={({ isActive }) =>
                isActive ? { ...linkBase, ...activeLink } : linkBase
              }
            >
              Services
            </NavLink>

            <NavLink
              to="/packages"
              style={({ isActive }) =>
                isActive ? { ...linkBase, ...activeLink } : linkBase
              }
            >
              Packages
            </NavLink>

            <NavLink
              to="/plantation"
              style={({ isActive }) =>
                isActive ? { ...linkBase, ...activeLink } : linkBase
              }
            >
              Plantation
            </NavLink>

            {/* PORTFOLIO DROPDOWN */}
            <div className="nav-item dropdown">

              <span
                className="nav-link dropdown-toggle"
                data-bs-toggle="dropdown"
                style={{
                  fontSize: "16px",
                  fontWeight: "600",
                  color: "#0f5132",
                  cursor: "pointer",
                  padding: "10px 10px",
                }}
              >
                Portfolio
              </span>

              <div
                className="dropdown-menu shadow border-0"
                style={{
                  minWidth: "250px",
                  borderRadius: "8px",
                  marginTop: "10px"
                }}
              >
                <h6
                  className="dropdown-header"
                  style={{ color: "#0f5132", fontWeight: "bold" }}
                >
                  Gallery
                </h6>

                <Link className="dropdown-item" to="/gallery/rooftop">
                  Rooftop Garden
                </Link>

                <Link className="dropdown-item" to="/gallery/restaurant">
                  Restaurant Garden
                </Link>

                <Link className="dropdown-item" to="/gallery/home">
                  Home Garden
                </Link>

                <Link className="dropdown-item" to="/gallery/industrial">
                  Industrial Gardens
                </Link>

                <div className="dropdown-divider"></div>

                <h6
                  className="dropdown-header"
                  style={{ color: "#0f5132", fontWeight: "bold" }}
                >
                  Projects
                </h6>

                <Link className="dropdown-item" to="/projects/landscaping">
                  Landscaping
                </Link>

                <Link className="dropdown-item" to="/projects/vertical-wall">
                  Vertical Wall
                </Link>

                <Link className="dropdown-item" to="/projects/balcony-makeover">
                  Balcony Makeover
                </Link>

                <Link className="dropdown-item" to="/projects/lawn-development">
                  Lawn Development
                </Link>

              </div>
            </div>

            <NavLink
              to="/contact"
              style={({ isActive }) =>
                isActive ? { ...linkBase, ...activeLink } : linkBase
              }
            >
              Contact
            </NavLink>

            {/* AUTH SECTION */}

            {currentUser ? (

              <div className="d-flex align-items-center ms-lg-3">

                <Link
                  to="/user"
                  style={{
                    marginRight: "15px",
                    textDecoration: "none",
                    color: "#0f5132",
                    fontWeight: "600"
                  }}
                >
                  👤 {currentUser.name}
                </Link>

                <button
                  onClick={logout}
                  style={{
                    borderRadius: "4px",
                    padding: "10px 20px",
                    backgroundColor: "#0f5132",
                    color: "#ffffff",
                    fontWeight: "bold",
                    border: "none"
                  }}
                >
                  Logout
                </button>

              </div>

            ) : (

              <Link
                to="/login"
                style={{
                  backgroundColor: "#0f5132",
                  border: "none",
                  color: "#ffffff",
                  padding: "12px 25px",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  marginLeft: "20px",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center"
                }}
              >
                Login <i className="fa fa-arrow-right ms-2"></i>
              </Link>

            )}

          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;