import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";


const Service = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    if (window.WOW) {
      new window.WOW().init();
    }

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {/* Spinner */}
      {loading && (
        <div
          id="spinner"
          className="bg-white position-fixed translate-middle w-100 vh-100 top-50 start-50 d-flex align-items-center justify-content-center"
          style={{ zIndex: 9999 }}
        >
          <div
            className="spinner-border text-primary"
            role="status"
            style={{ width: "3rem", height: "3rem" }}
          ></div>
        </div>
      )}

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
        {/* Page Header Start */}
    <div className="container-fluid page-header py-5 mb-5 wow fadeIn" data-wow-delay="0.1s">
        <div className="container text-center py-5">
            <h1 className="display-3 text-white mb-4 animated slideInDown">Services</h1>
            <nav aria-label="breadcrumb animated slideInDown">
                <ol className="breadcrumb justify-content-center mb-0">
                    <li className="breadcrumb-item"><a href="#">Home</a></li>
                    <li className="breadcrumb-item"><a href="#">Pages</a></li>
                    <li className="breadcrumb-item active" aria-current="page">Services</li>
                </ol>
            </nav>
        </div>
    </div>
    {/* Page Header End */}
          

    {/* Service Start */}
    <div className="container-xxl py-5">
        <div className="container">
            <div className="text-center mx-auto wow fadeInUp" data-wow-delay="0.1s" style={{maxWidth: "500px"}}>
                <p className="fs-5 fw-bold text-primary">Our Services</p>
                <h1 className="display-5 mb-5">Services That We Offer For You</h1>
            </div>
            <div className="row g-4">
                <div className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="0.1s">
                    <div className="service-item rounded d-flex h-100">
                        <div className="service-img rounded">
                            <img className="img-fluid" src="img/service-1.jpg" alt="" />
                        </div>
                        <div className="service-text rounded p-5">
                            <div className="btn-square rounded-circle mx-auto mb-3">
                                <img className="img-fluid" src="img/icon/icon-3.png" alt="Icon" />
                            </div>
                            <h4 className="mb-3">Landscaping</h4>
                            <p className="mb-4">Erat ipsum justo amet duo et elitr dolor, est duo duo eos lorem sed diam stet diam sed stet.</p>
                            <a className="btn btn-sm" href=""><i className="fa fa-plus text-primary me-2"></i>Read More</a>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="0.3s">
                    <div className="service-item rounded d-flex h-100">
                        <div className="service-img rounded">
                            <img className="img-fluid" src="img/service-2.jpg" alt="" />
                        </div>
                        <div className="service-text rounded p-5">
                            <div className="btn-square rounded-circle mx-auto mb-3">
                                <img className="img-fluid" src="img/icon/icon-6.png" alt="Icon" />
                            </div>
                            <h4 className="mb-3">Pruning plants</h4>
                            <p className="mb-4">Erat ipsum justo amet duo et elitr dolor, est duo duo eos lorem sed diam stet diam sed stet.</p>
                            <a className="btn btn-sm" href=""><i className="fa fa-plus text-primary me-2"></i>Read More</a>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="0.5s">
                    <div className="service-item rounded d-flex h-100">
                        <div className="service-img rounded">
                            <img className="img-fluid" src="img/service-3.jpg" alt="" />
                        </div>
                        <div className="service-text rounded p-5">
                            <div className="btn-square rounded-circle mx-auto mb-3">
                                <img className="img-fluid" src="img/icon/icon-5.png" alt="Icon" />
                            </div>
                            <h4 className="mb-3">Irrigation & Drainage</h4>
                            <p className="mb-4">Erat ipsum justo amet duo et elitr dolor, est duo duo eos lorem sed diam stet diam sed stet.</p>
                            <a className="btn btn-sm" href=""><i className="fa fa-plus text-primary me-2"></i>Read More</a>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="0.1s">
                    <div className="service-item rounded d-flex h-100">
                        <div className="service-img rounded">
                            <img className="img-fluid" src="img/service-4.jpg" alt="" />
                        </div>
                        <div className="service-text rounded p-5">
                            <div className="btn-square rounded-circle mx-auto mb-3">
                                <img className="img-fluid" src="img/icon/icon-4.png" alt="Icon" />
                            </div>
                            <h4 className="mb-3">Garden Maintenance </h4>
                            <p className="mb-4">Erat ipsum justo amet duo et elitr dolor, est duo duo eos lorem sed diam stet diam sed stet.</p>
                            <a className="btn btn-sm" href=""><i className="fa fa-plus text-primary me-2"></i>Read More</a>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="0.3s">
                    <div className="service-item rounded d-flex h-100">
                        <div className="service-img rounded">
                            <img className="img-fluid" src="img/service-5.jpg" alt="" />
                        </div>
                        <div className="service-text rounded p-5">
                            <div className="btn-square rounded-circle mx-auto mb-3">
                                <img className="img-fluid" src="img/icon/icon-8.png" alt="Icon" />
                            </div>
                            <h4 className="mb-3">Green Technology</h4>
                            <p className="mb-4">Erat ipsum justo amet duo et elitr dolor, est duo duo eos lorem sed diam stet diam sed stet.</p>
                            <a className="btn btn-sm" href=""><i className="fa fa-plus text-primary me-2"></i>Read More</a>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay="0.5s">
                    <div className="service-item rounded d-flex h-100">
                        <div className="service-img rounded">
                            <img className="img-fluid" src="img/service-6.jpg" alt="" />
                        </div>
                        <div className="service-text rounded p-5">
                            <div className="btn-square rounded-circle mx-auto mb-3">
                                <img className="img-fluid" src="img/icon/icon-2.png" alt="Icon" />
                            </div>
                            <h4 className="mb-3">Urban Gardening</h4>
                            <p className="mb-4">Erat ipsum justo amet duo et elitr dolor, est duo duo eos lorem sed diam stet diam sed stet.</p>
                            <a className="btn btn-sm" href=""><i className="fa fa-plus text-primary me-2"></i>Read More</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    {/* Service End */}
         {/* Footer Start */}
    <div className="container-fluid bg-dark text-light footer mt-5 py-5 wow fadeIn" data-wow-delay="0.1s">
        <div className="container py-5">
            <div className="row g-5">
                <div className="col-lg-3 col-md-6">
                    <h4 className="text-white mb-4">Our Office</h4>
                    <p className="mb-2"><i className="fa fa-map-marker-alt me-3"></i>123 Street, New York, USA</p>
                    <p className="mb-2"><i className="fa fa-phone-alt me-3"></i>+012 345 67890</p>
                    <p className="mb-2"><i className="fa fa-envelope me-3"></i>info@example.com</p>
                    <div className="d-flex pt-2">
                        <a className="btn btn-square btn-outline-light rounded-circle me-2" href=""><i className="fab fa-twitter"></i></a>
                        <a className="btn btn-square btn-outline-light rounded-circle me-2" href=""><i className="fab fa-facebook-f"></i></a>
                        <a className="btn btn-square btn-outline-light rounded-circle me-2" href=""><i className="fab fa-youtube"></i></a>
                        <a className="btn btn-square btn-outline-light rounded-circle me-2" href=""><i className="fab fa-linkedin-in"></i></a>
                    </div>
                </div>
                <div className="col-lg-3 col-md-6">
                    <h4 className="text-white mb-4">Services</h4>
                    <a className="btn btn-link" href="">Landscaping</a>
                    <a className="btn btn-link" href="">Pruning plants</a>
                    <a className="btn btn-link" href="">Urban Gardening</a>
                    <a className="btn btn-link" href="">Garden Maintenance</a>
                    <a className="btn btn-link" href="">Green Technology</a>
                </div>
                <div className="col-lg-3 col-md-6">
                    <h4 className="text-white mb-4">Quick Links</h4>
                    <a className="btn btn-link" href="">About Us</a>
                    <a className="btn btn-link" href="">Contact Us</a>
                    <a className="btn btn-link" href="">Our Services</a>
                    <a className="btn btn-link" href="">Terms & Condition</a>
                    <a className="btn btn-link" href="">Support</a>
                </div>
                <div className="col-lg-3 col-md-6">
                    <h4 className="text-white mb-4">Newsletter</h4>
                    <p>Dolor amet sit justo amet elitr clita ipsum elitr est.</p>
                    <div className="position-relative w-100">
                        <input className="form-control bg-light border-light w-100 py-3 ps-4 pe-5" type="text" placeholder="Your email" />
                        <button type="button" className="btn btn-primary py-2 position-absolute top-0 end-0 mt-2 me-2">SignUp</button>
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
        {/*© <a className="border-bottom" href="#">bloom Haven</a>, All Rights Reserved.*/}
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
  className="btn btn-lg btn-primary btn-lg-square rounded-circle back-to-top"
>
  <i className="bi bi-arrow-up"></i>
</a>
        
      )
    </>
  );
};

export default Service;
