import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Packages = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    if (window.WOW) new window.WOW().init();
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {/* Spinner */}
      {loading && (
        <div className="bg-white fixed inset-0 d-flex align-items-center justify-content-center z-3">
          <div
            className="spinner-border text-success"
            style={{ width: "3rem", height: "3rem" }}
          />
        </div>
      )}
      {/* Topbar */}
      <div
        className="container-fluid text-light px-0 py-2"
        style={{ backgroundColor: "#233F26" }}
      >
        <div className="row gx-0 d-none d-lg-flex">
          <div className="col-lg-7 px-5 text-start">
            <span className="me-4 fs-5">
              <i className="fa fa-phone-alt me-2"></i>+91 7041054335
            </span>
            <span className="fs-5">
              <i className="far fa-envelope me-2"></i>info@garden.com
            </span>
          </div>
          <div className="col-lg-5 px-5 fs-5 text-end">
            Follow Us:
            <a className="btn btn-link text-light">
              <i className="fab fs-5 fa-facebook-f"></i>
            </a>
            <a className="btn btn-link text-light">
              <i className="fab fs-5 fa-twitter"></i>
            </a>
            <a className="btn btn-link text-light">
              <i className="fab fs-5 fa-instagram"></i>
            </a>
          </div>
        </div>
      </div>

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
                        className="btn btn-success py-4 px-lg-4 rounded-0 d-none d-lg-block"
                      >
                        Get A Quote <i className="fa fa-arrow-right ms-3"></i>
                      </Link>
                    </div>
                  </nav>
            

      {/* Page Header */}
      <div
        className="container-fluid py-5 mb-5"
        style={{
          background:
            "linear-gradient(rgba(15,66,41,.6), rgba(15,66,41,.6)), url('/img/carousel1.jpg') center/cover no-repeat",
        }}
      >
        <div className="container text-center py-5">
          <h1 className="display-3 text-white">Packages</h1>
        </div>
      </div>

      {/* Packages Section */}
      <div className="container-xxl py-5">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: "600px" }}>
            <h2 style={{ color: "#2e7d32" }}>Our Garden Packages</h2>
            <p className="text-muted">
              Choose the perfect garden care plan for a greener and healthier space.
            </p>
          </div>

          <div className="row g-4 justify-content-center">
            {/* Starter Package */}
            <div className="col-lg-4 col-md-6">
              <div className="p-4 h-100 text-center bg-white rounded shadow">
                <h5 className="fw-bold">Starter Garden</h5>
                <h2 className="text-success fw-bold">₹1,999</h2>
                <ul className="list-unstyled text-start mt-3">
                  <li>✔ Monthly maintenance</li>
                  <li>✔ Lawn cleaning</li>
                  <li>✔ Watering</li>
                  <li>✔ Pruning</li>
                </ul>
                <Link to="/login" className="btn btn-outline-success w-100 mt-3">
                  Get Started
                </Link>
              </div>
            </div>

            {/* Healthy Package */}
            <div className="col-lg-4 col-md-6">
              <div className="p-4 h-100 text-center bg-white rounded shadow border border-success">
                <span className="badge bg-success mb-2">MOST POPULAR</span>
                <h5 className="fw-bold">Healthy Garden</h5>
                <h2 className="text-success fw-bold">₹3,999</h2>
                <ul className="list-unstyled text-start mt-3">
                  <li>✔ Advanced pruning</li>
                  <li>✔ Lawn mowing</li>
                  <li>✔ Fertilization</li>
                  <li>✔ Pest control</li>
                  <li>✔ Bi-weekly visit</li>
                  <li>✔ Phone & Email support</li>
                </ul>
                <Link to="/login" className="btn btn-success w-100 mt-3">
                  Get Started
                </Link>
              </div>
            </div>

            {/* Premium Package */}
            <div className="col-lg-4 col-md-6">
              <div className="p-4 h-100 text-center bg-white rounded shadow">
                <h5 className="fw-bold">Premium Garden</h5>
                <h2 className="text-success fw-bold">₹6,999</h2>
                <ul className="list-unstyled text-start mt-3">
                  <li>✔ Landscape design</li>
                  <li>✔ Soil testing</li>
                  <li>✔ Seasonal plantation</li>
                  <li>✔ Weekly visit</li>
                  <li>✔ Priority support</li>
                  <li>✔ Dedicated gardener</li>
                </ul>
                <Link to="/login" className="btn btn-outline-success w-100 mt-3">
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    {/* Footer Start */}
      <div className="container-fluid bg-dark text-light footer mt-5 py-5">
        <div className="container py-5">
          <div className="row g-5">
            <div className="col-lg-3 col-md-6">
              <h4 className="text-white mb-4">Our Office</h4>
              <p className="mb-2">
                <i className="fa fa-map-marker-alt me-3"></i>
                123 Street, Av Road, Anand
              </p>
              <p className="mb-2">
                <i className="fa fa-phone-alt me-3"></i>
                +91 7041054335
              </p>
              <p className="mb-2">
                <i className="fa fa-envelope me-3"></i>
                info@garden.com
              </p>

              <div className="d-flex pt-2">
                <a
                  className="btn btn-square btn-outline-light rounded-circle me-2"
                  href="#"
                >
                  <i className="fab fa-twitter"></i>
                </a>
                <a
                  className="btn btn-square btn-outline-light rounded-circle me-2"
                  href="#"
                >
                  <i className="fab fa-facebook-f"></i>
                </a>
                <a
                  className="btn btn-square btn-outline-light rounded-circle me-2"
                  href="#"
                >
                  <i className="fab fa-youtube"></i>
                </a>
                <a
                  className="btn btn-square btn-outline-light rounded-circle me-2"
                  href="#"
                >
                  <i className="fab fa-linkedin-in"></i>
                </a>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <h4 className="text-white mb-4">Services</h4>
              <a className="btn btn-link" href="#">
                Landscaping
              </a>
              <a className="btn btn-link" href="#">
                Pruning plants
              </a>
              <a className="btn btn-link" href="#">
                Urban Gardening
              </a>
              <a className="btn btn-link" href="#">
                Garden Maintenance
              </a>
              <a className="btn btn-link" href="#">
                Green Technology
              </a>
            </div>

            <div className="col-lg-3 col-md-6">
              <h4 className="text-white mb-4">Quick Links</h4>
              <a className="btn btn-link" href="about">
                About Us
              </a>
              <a className="btn btn-link" href="contact">
                Contact Us
              </a>
              <a className="btn btn-link" href="services">
                Our Services
              </a>
              <a className="btn btn-link" href="terms">
                Terms & Condition
              </a>
              <a className="btn btn-link" href="support">
                Support
              </a>
            </div>

            <div className="col-lg-3 col-md-6">
              <h4 className="text-white mb-4">Newsletter</h4>
              <p>
                Get the latest updates, offers, and gardening tips delivered to
                your inbox.
              </p>
              <div className="position-relative w-100">
                <input
                  className="form-control bg-light border-light w-100 py-3 ps-4 pe-5"
                  type="email"
                  placeholder="Your email"
                />
                <button
                  type="button"
                  className="btn btn-success py-2 position-absolute top-0 end-0 mt-2 me-2"
                >
                  SignUp
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Footer End */}

      {/* Copyright */}
      <div className="container-fluid copyright py-4">
        <div className="container">
          <div className="row">
            <div className="col-md-6 text-center text-md-start mb-3 mb-md-0">
              {"© 2026 Bloom Haven, All Rights Reserved."}
            </div>

            <div className="col-md-6 text-center text-md-end">
              Designed By{" Dhwani Panchal "}
            </div>
          </div>
        </div>
      </div>

      {/* Back to Top */}
      <a
        href="#"
        className="btn btn-lg btn-success btn-lg-square rounded-circle back-to-top"
        style={{
          position: "fixed",
          right: "30px",
          bottom: "30px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <i className="fa fa-arrow-up"></i>
      </a>
    </>
  );
};

export default Packages;
