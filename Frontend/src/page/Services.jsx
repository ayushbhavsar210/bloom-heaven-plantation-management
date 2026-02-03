import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Service = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    if (window.WOW) new window.WOW().init();
    return () => clearTimeout(timer);
  }, []);

  const services = [
    {
      title: "Home Garden Care Solutions",
      desc: "Complete garden maintenance for villas and residential spaces with eco-friendly practices.",
      img: "/img/service-1.jpg",
    },
    {
      title: "Landscape Design & Development",
      desc: "Creative outdoor landscaping solutions that enhance beauty and property value.",
      img: "/img/service-2.jpg",
    },
    {
      title: "Hospitality Green Space Management",
      desc: "Premium garden design and maintenance services for resorts and hotels.",
      img: "/img/service-3.jpg",
    },
    {
      title: "Commercial Landscape Maintenance",
      desc: "Professional green area maintenance for malls, complexes, and commercial properties.",
      img: "/img/service-4.jpg",
    },
    {
      title: "Corporate Green Office Solutions",
      desc: "Indoor and outdoor greenery solutions to create healthy office environments.",
      img: "/img/service-5.jpg",
    },
  ];

  return (
    <>
      {/* Spinner */}
      {loading && (
        <div
          className="bg-white position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ zIndex: 9999 }}
        >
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
              <i className="fab fa-facebook-f"></i>
            </a>
            <a className="btn btn-link text-light">
              <i className="fab fa-twitter"></i>
            </a>
            <a className="btn btn-link text-light">
              <i className="fab fa-instagram"></i>
            </a>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <nav className="navbar navbar-expand-lg bg-white navbar-light sticky-top p-0">
        <Link to="/" className="navbar-brand d-flex align-items-center px-4 px-lg-5">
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
            <Link to="/" className="nav-item nav-link">Home</Link>
            <Link to="/about" className="nav-item nav-link">About</Link>
            <Link to="/services" className="nav-item nav-link active">Services</Link>
            
            <Link to="/packages" className="nav-item nav-link">Packages</Link>
            <Link to="/contact" className="nav-item nav-link">Contact</Link>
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
          <h1 className="display-3 text-white">Our Services</h1>
        </div>
      </div>

      {/* Services */}
      <div className="container-xxl py-5">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: "500px" }}>
            <p className="fs-5 fw-bold text-success">What We Offer</p>
            <h1 className="display-6">
              Professional Gardening & Landscaping Services
            </h1>
          </div>

          <div className="row g-4">
            {services.map((service, index) => (
              <div
                className="col-lg-4 col-md-6 wow fadeInUp"
                data-wow-delay={`${index * 0.1}s`}
                key={index}
              >
                <div className="service-item rounded shadow overflow-hidden">
                  <div className="position-relative">
                    <img
                      className="img-fluid w-100"
                      src={service.img}
                      alt={service.title}
                    />

                    <div className="service-overlay text-center">
                      <h4 className="fw-bold mb-2">{service.title}</h4>
                      <p>{service.desc}</p>
                      <Link to="/contact" className="btn btn-success px-4 py-2">
                        Get Quote
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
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
              <a className="btn btn-link" href="#">
                About Us
              </a>
              <a className="btn btn-link" href="#">
                Contact Us
              </a>
              <a className="btn btn-link" href="#">
                Our Services
              </a>
              <a className="btn btn-link" href="#">
                Terms & Condition
              </a>
              <a className="btn btn-link" href="#">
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

export default Service;
