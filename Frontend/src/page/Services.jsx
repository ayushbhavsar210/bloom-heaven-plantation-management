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
      title: "Residential Gardening",
      desc: "Complete home garden solutions including lawn care, plant maintenance and seasonal plantation.",
      icon: "fa-home",
      img: "/img/service-1.jpg",
    },
    {
      title: "Landscaping",
      desc: "Creative landscape design and execution for villas, societies and open spaces.",
      icon: "fa-tree",
      img: "/img/service-2.jpg",
    },
    {
      title: "Resort Gardening",
      desc: "Premium gardening services to enhance beauty and guest experience in resorts and hotels.",
      icon: "fa-hotel",
      img: "/img/service-3.jpg",
    },
    {
      title: "Commercial Complex Gardening",
      desc: "Professional green maintenance for malls, complexes and business parks.",
      icon: "fa-building",
      img: "/img/service-4.jpg",
    },
    {
      title: "Office Gardening",
      desc: "Indoor & outdoor office plant solutions to create a healthy and positive workspace.",
      icon: "fa-briefcase",
      img: "/img/service-5.jpg",
    },
  ];

  return (
    <>
      {/* Spinner */}
      {loading && (
        <div className="bg-white position-fixed top-0 start-0 w-100 vh-100 d-flex align-items-center justify-content-center" style={{ zIndex: 9999 }}>
          <div className="spinner-border text-success" style={{ width: "3rem", height: "3rem" }} />
        </div>
      )}

      {/* Topbar */}
      <div className="container-fluid text-light px-0 py-2" style={{ backgroundColor: "#233F26" }}>
        <div className="row gx-0 d-none d-lg-flex">
          <div className="col-lg-7 px-5 text-start">
            <span className="me-4 fs-5"><i className="fa fa-phone-alt me-2"></i>+91 7041054335</span>
            <span className="fs-5"><i className="far fa-envelope me-2"></i>info@garden.com</span>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <nav className="navbar navbar-expand-lg bg-white navbar-light sticky-top p-0">
        <Link to="/" className="navbar-brand d-flex align-items-center px-4 px-lg-5">
          <img src="/img/bloom.JPG" alt="Logo" style={{ height: "60px" }} />
          <h1 className="m-0 ms-2">Bloom Haven</h1>
        </Link>
      </nav>

      {/* Page Header */}
      <div
        className="container-fluid py-5 mb-5"
        style={{
          background:
            "linear-gradient(rgba(15,66,41,.7), rgba(15,66,41,.7)), url('/img/carousel1.jpg') center/cover no-repeat",
        }}
      >
        <div className="container text-center py-5">
          <h1 className="display-3 text-white">Our Services</h1>
          <p className="text-white fs-5 mt-3">Professional Gardening & Landscaping Solutions</p>
        </div>
      </div>

      {/* Services Section */}
      <div className="container-xxl py-5">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: "600px" }}>
            <p className="fs-5 fw-bold text-success">What We Do</p>
            <h1 className="display-5">Gardening Services We Provide</h1>
          </div>

          <div className="row g-4">
            {services.map((service, index) => (
              <div className="col-lg-4 col-md-6 wow fadeInUp" data-wow-delay={`${index * 0.1}s`} key={index}>
                <div className="service-item rounded overflow-hidden shadow-sm h-100">
                  <img className="img-fluid w-100" src={service.img} alt={service.title} />
                  <div className="p-4 text-center">
                    <div className="service-icon mb-3">
                      <i className={`fa ${service.icon} fa-3x text-success`}></i>
                    </div>
                    <h4 className="fw-bold mb-3">{service.title}</h4>
                    <p className="mb-4">{service.desc}</p>
                    <Link to="/contact" className="btn btn-success px-4 py-2">
                      Get Quote
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Back to Top */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="btn btn-lg btn-success rounded-circle"
        style={{ position: "fixed", right: "30px", bottom: "30px", zIndex: 99 }}
      >
        <i className="fa fa-arrow-up"></i>
      </button>
    </>
  );
};

export default Service;
