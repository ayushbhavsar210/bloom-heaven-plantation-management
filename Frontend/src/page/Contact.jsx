import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Contact = () => {
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="vh-100 d-flex justify-content-center align-items-center bg-white">
        <div className="spinner-border text-success" style={{ width: "3rem", height: "3rem" }} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid px-0 overflow-hidden">
      
      {/* --- Topbar --- */}
      <div className="container-fluid text-light px-0 py-2" style={{ backgroundColor: "#233F26" }}>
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
            <a className="btn btn-link text-light"><i className="fab fs-5 fa-facebook-f"></i></a>
            <a className="btn btn-link text-light"><i className="fab fs-5 fa-twitter"></i></a>
            <a className="btn btn-link text-light"><i className="fab fs-5 fa-instagram"></i></a>
          </div>
        </div>
      </div>

      {/* --- Navbar --- */}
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

      {/* --- Page Header (SCROLLING IMAGE) --- */}
      <div 
        className="container-fluid page-header py-5 mb-5 wow fadeIn" 
        style={{ 
          background: "linear-gradient(rgba(15, 66, 41, .6), rgba(15, 66, 41, .6)), url('img/carousel1.jpg') center center no-repeat",
          backgroundSize: 'cover',
          /* KEY CHANGE: We ensure background-attachment is NOT 'fixed' so it scrolls with the page */
          backgroundAttachment: 'scroll' 
        }}
      >
        <div className="container text-center py-5">
          <h1 className="display-3 text-white mb-4 animated slideInDown">Contact Us</h1>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb justify-content-center mb-0 animated slideInDown">
              <li className="breadcrumb-item"><Link className="text-white" to="/">Home</Link></li>
              <li className="breadcrumb-item"><a className="text-white" href="#">Pages</a></li>
              <li className="breadcrumb-item active text-white-50" aria-current="page">Contact</li>
            </ol>
          </nav>
        </div>
      </div>

      {/* --- Main Contact Content --- */}
      <div className="container-xxl py-5">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-6 wow fadeIn" data-wow-delay="0.1s">
              <p className="fs-5 fw-bold text-success uppercase">Contact Us</p>
              <h1 className="display-5 mb-5 fw-bold">If You Have Any Query, Please Contact Us</h1>
              <p className="mb-4">Our team is ready to help you create the garden of your dreams. Feel free to reach out via the form below.</p>
              
              <form>
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input type="text" className="form-control" id="name" placeholder="Your Name" />
                      <label htmlFor="name">Your Name</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input type="email" className="form-control" id="email" placeholder="Your Email" />
                      <label htmlFor="email">Your Email</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="form-floating">
                      <input type="text" className="form-control" id="subject" placeholder="Subject" />
                      <label htmlFor="subject">Subject</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="form-floating">
                      <textarea className="form-control" placeholder="Leave a message here" id="message" style={{ height: "150px" }}></textarea>
                      <label htmlFor="message">Message</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <button className="btn btn-success py-3 px-5 w-100 shadow-sm" type="submit">
                      Send Message <i className="fa fa-paper-plane ms-2"></i>
                    </button>
                  </div>
                </div>
              </form>
            </div>

            <div className="col-lg-6 wow fadeIn" data-wow-delay="0.5s">
              <div className="position-relative rounded-3 overflow-hidden h-100 shadow" style={{ minHeight: "450px" }}>
                <iframe 
                  className="position-relative w-100 h-100"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14711.23456789!2d72.92!3d22.56!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjLCsDMzJzM2LjAiTiA3MsKwNTUnMTIuMCJF!5e0!3m2!1sen!2sin!4v123456789"
                  frameBorder="0" 
                  style={{ border: 0 }} 
                  allowFullScreen="" 
                  aria-hidden="false" 
                  tabIndex="0"
                  title="Bloom Haven Location"
                ></iframe>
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
    </div>
  );
};

export default Contact;