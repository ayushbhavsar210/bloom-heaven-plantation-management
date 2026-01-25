import { useEffect, useState } from "react";
import { Link } from "react-router-dom";


const About = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Artificial delay to show the spinner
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
    /* MAIN WRAPPER: 
       - "container-fluid" makes the width 100%.
       - "px-0" removes side padding so sections touch the screen edges.
       - "overflow-hidden" prevents horizontal scrollbars.
    */
    <div className="container-fluid px-0 overflow-hidden">
      
      {/* Topbar */}
      <div
  className="container-fluid text-light px-0 py-2"
  style={{ backgroundColor: "#233F26" }}>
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

      {/* --- Navbar Start (Full Width) --- */}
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
            <Link to="/" className="nav-item nav-link active">Home</Link>
            <Link to="/about" className="nav-item nav-link">About</Link>
            <Link to="/services" className="nav-item nav-link">Services</Link>
            <Link to="/contact" className="nav-item nav-link">Contact</Link>
            <Link to="/project" className="nav-item nav-link">Project</Link>
            <div className="nav-item dropdown">
                    <a href="#" className="nav-link dropdown-toggle" data-bs-toggle="dropdown">Pages</a>
                    <div className="dropdown-menu bg-light m-0">
                        <a href="feature.html" className="dropdown-item">Features</a>
                        <a href="quote.html" className="dropdown-item">Free Quote</a>
                        <a href="team.html" className="dropdown-item">Our Team</a>
                        <a href="testimonial.html" className="dropdown-item">Testimonial</a>
                        <a href="404.html" className="dropdown-item">404 Page</a>
                    </div>
          </div>
        </div>
          <Link
  to="/contact"
  className="btn btn-success py-4 px-lg-4 rounded-0 d-none d-lg-block"
>
  Get A Quote <i className="fa fa-arrow-right ms-3"></i>
</Link>

        </div>
      </nav>

      {/* --- Page Header Start (Full Width Background) --- */}
      <div 
        className="container-fluid page-header py-5 mb-5 wow fadeIn" 
        style={{ 
background: "linear-gradient(rgba(15, 66, 41, .6), rgba(15, 66, 41, .6)), url('img/carousel1.jpg') center center no-repeat",
          backgroundSize: 'cover'
        }}
      >
        <div className="container text-center py-5">
          <h1 className="display-3 text-white mb-4 animated slideInDown">About Us</h1>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb justify-content-center mb-0 animated slideInDown">
              <li className="breadcrumb-item"><a className="text-white" href="#">Home</a></li>
              <li className="breadcrumb-item"><a className="text-white" href="#">Pages</a></li>
              <li className="breadcrumb-item active text-white-50" aria-current="page">About</li>
            </ol>
          </nav>
        </div>
      </div>

      {/* --- About Content Start --- */}
      <div className="container-xxl py-5">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-3 col-md-5 wow fadeInUp" data-wow-delay="0.1s">
              <img className="img-fluid rounded shadow" src="img/about.jpg" alt="About" />
            </div>
            <div className="col-lg-6 col-md-7 wow fadeInUp" data-wow-delay="0.3s">
              <h1 className="display-1 text-success mb-0">25</h1>
              <p className="text-success mb-4 fw-bold">Years of Experience</p>
              <h1 className="display-5 mb-4">We Make Your Home Like A Garden</h1>
              <p className="mb-4">Tempor erat elitr rebum at clita. Diam dolor diam ipsum sit. Aliqu diam amet diam et eos. Clita erat ipsum et lorem et sit, sed stet lorem sit clita duo justo magna dolore erat amet</p>
              <a className="btn btn-success py-3 px-5" href="">Explore More</a>
            </div>
            <div className="col-lg-3 col-md-12 wow fadeInUp" data-wow-delay="0.5s">
              <div className="row g-5">
                <div className="col-12 col-sm-6 col-lg-12">
                  <div className="border-start border-4 border-success ps-4">
                    <i className="fa fa-award fa-3x text-success mb-3"></i>
                    <h4 className="mb-3">Award Winning</h4>
                    <span>Clita erat ipsum et lorem et sit, sed stet lorem sit clita duo justo magna</span>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-lg-12">
                  <div className="border-start border-4 border-success ps-4">
                    <i className="fa fa-users fa-3x text-success mb-3"></i>
                    <h4 className="mb-3">Dedicated Team</h4>
                    <span>Clita erat ipsum et lorem et sit, sed stet lorem sit clita duo justo magna</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- Facts (Full Width Parallax) --- */}
      <div 
        className="container-fluid facts my-5 py-5" 
        style={{ 
            background: "linear-gradient(rgba(15, 66, 41, .8), rgba(15, 66, 41, .8)), url('img/carousel1.jpg') fixed center center",
            backgroundSize: 'cover'
        }}
      >
        <div className="container py-5">
          <div className="row g-5">
            {[
              { num: "123", label: "Happy Clients", delay: "0.1s" },
              { num: "456", label: "Projects Completed", delay: "0.3s" },
              { num: "789", label: "Dedicated Staff", delay: "0.5s" },
              { num: "99", label: "Awards Achieved", delay: "0.7s" }
            ].map((fact, index) => (
              <div key={index} className="col-sm-6 col-lg-3 text-center wow fadeIn" data-wow-delay={fact.delay}>
                <h1 className="display-4 text-white" data-toggle="counter-up">{fact.num}</h1>
                <span className="fs-5 fw-semi-bold text-light">{fact.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
       {/* Team Start */}
    <div className="container-xxl py-5">
        <div className="container">
            <div className="text-center mx-auto wow fadeInUp" data-wow-delay="0.1s" style={{ maxWidth: "500px" }}>
                <p className="fs-5 fw-bold text-primary">Our Team</p>
                <h1 className="display-5 mb-5">Dedicated & Experienced Team Members</h1>
            </div>
            <div className="row g-4">
                <div className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="0.1s">
                    <div className="team-item rounded">
                        <img className="img-fluid" src="img/gardener-1.png" alt="" />
                        <div className="team-text">
                            <h4 className="mb-0">Doris Jordan</h4>
                            <p className="text-success">Landscape Designer</p>
                            <div className="team-social d-flex">
                                <a className="btn btn-square rounded-circle me-2" href=""><i className="fab fa-facebook-f"></i></a>
                                <a className="btn btn-square rounded-circle me-2" href=""><i className="fab fa-twitter"></i></a>
                                <a className="btn btn-square rounded-circle me-2" href=""><i className="fab fa-instagram"></i></a>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="0.3s">
                    <div className="team-item rounded">
                        <img className="img-fluid" src="img/gardener-2.png" alt="" />
                        <div className="team-text">
                            <h4 className="mb-0">Diana Wagner</h4>
                            <p className="text-success">Garden Designer</p>
                            <div className="team-social d-flex">
                                <a className="btn btn-square rounded-circle me-2" href=""><i className="fab fa-facebook-f"></i></a>
                                <a className="btn btn-square rounded-circle me-2" href=""><i className="fab fa-twitter"></i></a>
                                <a className="btn btn-square rounded-circle me-2" href=""><i className="fab fa-instagram"></i></a>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="0.5s">
                    <div className="team-item rounded">
                        <img className="img-fluid" src="img/gardener-3.png" alt="" />
                        <div className="team-text">
                            <h4 className="mb-0">Johnny Ramirez</h4>
                            <p className="text-success">Senior Gardener</p>
                            <div className="team-social d-flex">
                                <a className="btn btn-square rounded-circle me-2" href=""><i className="fab fa-facebook-f"></i></a>
                                <a className="btn btn-square rounded-circle me-2" href=""><i className="fab fa-twitter"></i></a>
                                <a className="btn btn-square rounded-circle me-2" href=""><i className="fab fa-instagram"></i></a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    {/* Team End */}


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

export default About;