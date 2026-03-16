import React from "react";
import { Link } from "react-router-dom";

function Footer() {

  const quickLinkStyle = {
    color: "#ccc",
    textDecoration: "none",
    fontSize: "15px",
  };

  const iconStyle = {
    color: "#fff",
    fontSize: "16px",
    width: "35px",
    height: "35px",
    border: "1px solid #444",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textDecoration: "none",
  };

  return (
    <>
      {/* Footer Start */}
      <div
        className="container-fluid mt-5"
        style={{
          backgroundColor: "#111",
          color: "#ccc",
          paddingTop: "60px",
          paddingBottom: "40px",
        }}
      >
        <div className="container">
          <div className="row align-items-start text-center text-lg-start">

            {/* LEFT - OUR OFFICE */}
            <div className="col-lg-4 col-md-6 mb-4">
              <h4 style={{ color: "#fff", marginBottom: "20px" }}>
                Our Office
              </h4>

              <p>
                <i className="fa fa-map-marker-alt me-3"></i>
                123 Street, AV Road, Anand
              </p>

              <p>
                <i className="fa fa-phone-alt me-3"></i>
                +91 7041054335
              </p>

              <p>
                <i className="fa fa-envelope me-3"></i>
                info@bloomhaven.com
              </p>

              <div className="d-flex justify-content-center justify-content-lg-start mt-3 gap-3">
                <a href="#" style={iconStyle}>
                  <i className="fab fa-facebook-f"></i>
                </a>
                <a href="#" style={iconStyle}>
                  <i className="fab fa-instagram"></i>
                </a>
                <a href="#" style={iconStyle}>
                  <i className="fab fa-twitter"></i>
                </a>
                <a href="#" style={iconStyle}>
                  <i className="fab fa-linkedin-in"></i>
                </a>
              </div>
            </div>

            {/* CENTER - LOGO */}
            <div className="col-lg-4 col-md-12 text-center mb-4">
              <img
                src="/img/bloom.JPG"
                alt="Bloom Haven Logo"
                style={{
                  width: "200px",
                  marginBottom: "20px",
                }}
              />

              <p style={{ fontSize: "18px", color: "#aaa" }}>
                Bringing Nature Closer To Your Home 🌿
              </p>
            </div>

            {/* RIGHT - QUICK LINKS */}
            <div className="col-lg-4 col-md-6 mb-4 d-flex justify-content-lg-end justify-content-center">
              <div style={{ textAlign: "left" }}>
                <h4 style={{ color: "#fff", marginBottom: "20px" }}>
                  Quick Links
                </h4>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  <Link to="/" style={quickLinkStyle}>Home</Link>
                  <Link to="/about" style={quickLinkStyle}>About Us</Link>
                  <Link to="/services" style={quickLinkStyle}>Services</Link>
                  <Link to="/packages" style={quickLinkStyle}>Packages</Link>
                  <Link to="/projects" style={quickLinkStyle}>Projects</Link>
                  <Link to="/plantation" style={quickLinkStyle}>Plantation</Link>
                  <Link to="/contact" style={quickLinkStyle}>Contact</Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div
        style={{
          backgroundColor: "#000",
          color: "#aaa",
          padding: "15px 0",
          textAlign: "center",
          fontSize: "14px",
        }}
      >
        © 2026 Bloom Haven. All Rights Reserved. | Designed By Dhwani Panchal
      </div>

      {/* WhatsApp Floating Button */}
      <a
        href="https://wa.me/917041054335"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          position: "fixed",
          right: "25px",
          bottom: "80px",
          backgroundColor: "#25D366",
          color: "#fff",
          width: "55px",
          height: "55px",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textDecoration: "none",
          fontSize: "26px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          zIndex: "999",
        }}
      >
        <i className="fab fa-whatsapp"></i>
      </a>

      {/* Back to Top Button */}
      <a
        href="#"
        style={{
          position: "fixed",
          right: "25px",
          bottom: "25px",
          backgroundColor: "#28a745",
          color: "#fff",
          width: "45px",
          height: "45px",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textDecoration: "none",
          fontSize: "18px",
        }}
      >
        <i className="fa fa-arrow-up"></i>
      </a>
    </>
  );
}

export default Footer;
