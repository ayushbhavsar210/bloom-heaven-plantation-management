import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Project = () => {
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('*');

  useEffect(() => {
    // Show spinner for a brief moment to match your other pages
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const projects = [
    { id: 1, category: 'first', title: 'Landscaping', img: '/img/service-1.jpg' },
    { id: 2, category: 'second', title: 'Pruning plants', img: '/img/service-2.jpg' },
    { id: 3, category: 'first', title: 'Irrigation & Drainage', img: '/img/service-3.jpg' },
    { id: 4, category: 'second', title: 'Garden Maintenance', img: '/img/service-4.jpg' },
    { id: 5, category: 'first', title: 'Green Technology', img: '/img/service-5.jpg' },
    { id: 6, category: 'second', title: 'Urban Gardening', img: '/img/service-6.jpg' },
  ];

  const filteredProjects = filter === '*' 
    ? projects 
    : projects.filter(p => p.category === filter);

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
      
      {/* Topbar */}
      <div className="container-fluid text-light px-0 py-2" style={{ backgroundColor: "#233F26" }}>
        <div className="row gx-0 d-none d-lg-flex">
          <div className="col-lg-7 px-5 text-start">
            <span className="me-4 fs-5"><i className="fa fa-phone-alt me-2"></i>+91 7041054335</span>
            <span className="fs-5"><i className="far fa-envelope me-2"></i>info@garden.com</span>
          </div>
          <div className="col-lg-5 px-5 fs-5 text-end text-white">
            Follow Us:
            <a className="btn btn-link text-light px-2"><i className="fab fa-facebook-f"></i></a>
            <a className="btn btn-link text-light px-2"><i className="fab fa-twitter"></i></a>
            <a className="btn btn-link text-light px-2"><i className="fab fa-instagram"></i></a>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <nav className="navbar navbar-expand-lg bg-white navbar-light sticky-top p-0 shadow-sm">
        <Link to="/" className="navbar-brand d-flex align-items-center px-4 px-lg-5">
          <img src="/img/bloom.JPG" alt="Logo" style={{ height: "60px" }} />
          <h1 className="m-0 ms-2 text-success fw-bold">Bloom Haven</h1>
        </Link>
        <button className="navbar-toggler me-4" type="button" data-bs-toggle="collapse" data-bs-target="#navbarCollapse">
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
          <Link to="/contact" className="btn btn-success py-4 px-lg-4 rounded-0 d-none d-lg-block">
            Get A Quote <i className="fa fa-arrow-right ms-3"></i>
          </Link>
        </div>
      </nav>

      {/* Page Header */}
      <div 
        className="container-fluid page-header py-5 mb-5" 
        style={{ 
          background: "linear-gradient(rgba(15, 66, 41, .6), rgba(15, 66, 41, .6)), url('/img/carousel1.jpg') center center no-repeat",
          backgroundSize: 'cover',
          backgroundAttachment: 'scroll' 
        }}
      >
        <div className="container text-center py-5">
          <h1 className="display-3 text-white mb-4 animated slideInDown">Our Projects</h1>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb justify-content-center mb-0 animated slideInDown">
              <li className="breadcrumb-item"><Link className="text-white text-decoration-none" to="/">Home</Link></li>
              <li className="breadcrumb-item active text-white-50">Projects</li>
            </ol>
          </nav>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="container-xxl py-5">
        <div className="container">
          <div className="text-center mx-auto mb-5 wow fadeInUp" style={{maxWidth: "600px"}}>
            <p className="fs-5 fw-bold text-success uppercase">Our Projects</p>
            <h1 className="display-5 mb-5 fw-bold">Some Of Our Wonderful Projects</h1>
          </div>

          <div className="row mb-5">
            <div className="col-12 text-center">
              <ul className="list-inline mb-0">
                <li className={`list-inline-item px-4 py-2 btn ${filter === '*' ? 'btn-success' : 'btn-outline-success'} rounded-pill m-1`} 
                    onClick={() => setFilter('*')} style={{cursor: 'pointer'}}>All</li>
                <li className={`list-inline-item px-4 py-2 btn ${filter === 'first' ? 'btn-success' : 'btn-outline-success'} rounded-pill m-1`} 
                    onClick={() => setFilter('first')} style={{cursor: 'pointer'}}>Complete Projects</li>
                <li className={`list-inline-item px-4 py-2 btn ${filter === 'second' ? 'btn-success' : 'btn-outline-success'} rounded-pill m-1`} 
                    onClick={() => setFilter('second')} style={{cursor: 'pointer'}}>Ongoing Projects</li>
              </ul>
            </div>
          </div>

          <div className="row g-4">
            {filteredProjects.map((project) => (
              <div key={project.id} className="col-lg-4 col-md-6">
                <div className="rounded overflow-hidden shadow-sm h-100 bg-white border">
                  <div className="position-relative overflow-hidden">
                    <img className="img-fluid w-100" src={project.img} alt={project.title} style={{height: '280px', objectFit: 'cover'}} />
                    <div className="position-absolute w-100 h-100 top-0 start-0 d-flex align-items-center justify-content-center"
                         style={{ background: "rgba(15, 66, 41, .7)", opacity: 0, transition: ".5s" }}
                         onMouseEnter={(e) => (e.currentTarget.style.opacity = 1)}
                         onMouseLeave={(e) => (e.currentTarget.style.opacity = 0)}>
                        <a className="btn btn-lg-square btn-light rounded-circle m-1" href={project.img}><i className="fa fa-eye"></i></a>
                        <Link className="btn btn-lg-square btn-light rounded-circle m-1" to="#"><i className="fa fa-link"></i></Link>
                    </div>
                  </div>
                  <div className="p-4 text-center">
                    <h4 className="fw-bold mb-0 text-dark">{project.title}</h4>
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
    </div>
  );
};

export default Project;