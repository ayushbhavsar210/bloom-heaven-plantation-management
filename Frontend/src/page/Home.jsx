import React from "react";
import { Link } from "react-router-dom";

function Home() {
  return (
    <>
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
            <Link to="/" className="nav-item nav-link active">
              Home
            </Link>
            <Link to="/about" className="nav-item nav-link">
              About
            </Link>
            <Link to="/services" className="nav-item nav-link">
              Services
            </Link>
            <Link to="/contact" className="nav-item nav-link">
              Contact
            </Link>
            <Link to="/project" className="nav-item nav-link">
              Project
            </Link>
            <div className="nav-item dropdown">
              <a
                href="#"
                className="nav-link dropdown-toggle"
                data-bs-toggle="dropdown"
              >
                Pages
              </a>
              <div className="dropdown-menu bg-light m-0">
                <a href="feature.html" className="dropdown-item">
                  Features
                </a>
                <a href="quote.html" className="dropdown-item">
                  Free Quote
                </a>
                <a href="team.html" className="dropdown-item">
                  Our Team
                </a>
                <a href="testimonial.html" className="dropdown-item">
                  Testimonial
                </a>
                <a href="404.html" className="dropdown-item">
                  404 Page
                </a>
              </div>
            </div>
          </div>
          <Link to="/login" className="nav-item nav-link">
            Login
          </Link>
          <Link
            to="/contact"
            className="btn btn-success py-3 px-lg-3 rounded-0 d-none d-lg-block"
          >
            Get A Quote <i className="fa fa-arrow-right ms-3"></i>
          </Link>
        </div>
      </nav>

      {/* Carousel Start */}
      <div className="container-fluid p-0 mb-5 wow fadeIn" data-wow-delay="0.1s">
        <div
          id="header-carousel"
          className="carousel slide"
          data-bs-ride="carousel"
        >
          <div className="carousel-inner">
            <div
              className="carousel-item active"
              style={{ height: "100vh", minHeight: "600px" }}
            >
              <img
                className="w-100 h-100"
                src="img/carousel1.jpg"
                alt="Image"
                style={{ objectFit: "cover" }}
              />
              <div
                className="carousel-caption d-flex align-items-center justify-content-center"
                style={{
                  background: "rgba(15, 66, 41, .6)",
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}
              >
                <div className="container">
                  <div className="row justify-content-center">
                    <div className="col-lg-8 text-center">
                      <h1 className="display-1 text-white mb-5 animated slideInDown">
                        Make Your Home Like Garden
                      </h1>
                      <a href="" className="btn btn-success py-sm-3 px-sm-5">
                        Explore More
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="carousel-item"
              style={{ height: "100vh", minHeight: "600px" }}
            >
              <img
                className="w-100 h-100"
                src="img/carousel2.jpg"
                alt="Image"
                style={{ objectFit: "cover" }}
              />
              <div
                className="carousel-caption d-flex align-items-center justify-content-center"
                style={{
                  background: "rgba(15, 66, 41, .6)",
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}
              >
                <div className="container">
                  <div className="row justify-content-center">
                    <div className="col-lg-7 text-center">
                      <h1 className="display-1 text-white mb-5 animated slideInDown">
                        Create Your Own Small Garden At Home
                      </h1>
                      <a href="" className="btn btn-success py-sm-3 px-sm-5">
                        Explore More
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <button
            className="carousel-control-prev"
            type="button"
            data-bs-target="#header-carousel"
            data-bs-slide="prev"
          >
            <span
              className="carousel-control-prev-icon"
              aria-hidden="true"
            ></span>
            <span className="visually-hidden">Previous</span>
          </button>
          <button
            className="carousel-control-next"
            type="button"
            data-bs-target="#header-carousel"
            data-bs-slide="next"
          >
            <span
              className="carousel-control-next-icon"
              aria-hidden="true"
            ></span>
            <span className="visually-hidden">Next</span>
          </button>
        </div>
      </div>
      {/* Carousel End */}

      {/* Top Feature Start */}
      <div className="container-fluid top-feature py-5 pt-lg-0">
        <div className="container py-5 pt-lg-0">
          <div className="row gx-0">
            <div className="col-lg-4 wow fadeIn" data-wow-delay="0.1s">
              <div
                className="bg-white shadow d-flex align-items-center h-100 px-5"
                style={{ minHeight: "160px" }}
              >
                <div className="d-flex">
                  <div className="flex-shrink-0 btn-lg-square rounded-circle bg-light">
                    <i className="fa fa-times text-success"></i>
                  </div>
                  <div className="ps-3">
                    <h4>No Hidden Cost</h4>
                    <span>Clear and transparent pricing you can trust.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-4 wow fadeIn" data-wow-delay="0.3s">
              <div
                className="bg-white shadow d-flex align-items-center h-100 px-5"
                style={{ minHeight: "160px" }}
              >
                <div className="d-flex">
                  <div className="flex-shrink-0 btn-lg-square rounded-circle bg-light">
                    <i className="fa fa-users text-success"></i>
                  </div>
                  <div className="ps-3">
                    <h4>Dedicated Team</h4>
                    <span>
                      A skilled and passionate team focused on your
                      satisfaction.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-4 wow fadeIn" data-wow-delay="0.5s">
              <div
                className="bg-white shadow d-flex align-items-center h-100 px-5"
                style={{ minHeight: "160px" }}
              >
                <div className="d-flex">
                  <div className="flex-shrink-0 btn-lg-square rounded-circle bg-light">
                    <i className="fa fa-phone text-success"></i>
                  </div>
                  <div className="ps-3">
                    <h4>24/7 Available</h4>
                    <span>We are available anytime to support your needs.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Top Feature End */}

      {/* About Start */}
      <div className="container-xxl py-5">
        <div className="container">
          <div className="row g-5 align-items-end">
            <div
              className="col-lg-3 col-md-5 wow fadeInUp"
              data-wow-delay="0.1s"
            >
              <img
                className="img-fluid rounded"
                data-wow-delay="0.1s"
                src="img/about.jpg"
              />
            </div>
            <div
              className="col-lg-6 col-md-7 wow fadeInUp"
              data-wow-delay="0.3s"
            >
              <h1 className="display-1 text-success mb-0">25</h1>
              <p className="text-success mb-4">Year of Experience</p>
              <h1 className="display-5 mb-4">We Make Your Home Like A Garden</h1>
              <p className="mb-4">
                Tempor erat elitr rebum at clita. Diam dolor diam ipsum sit.
                Aliqu diam amet diam et eos. Clita erat ipsum et lorem et sit,
                sed stet lorem sit clita duo justo magna dolore erat amet
              </p>
              <a className="btn btn-success py-3 px-4" href="">
                Explore More
              </a>
            </div>
            <div
              className="col-lg-3 col-md-12 wow fadeInUp"
              data-wow-delay="0.5s"
            >
              <div className="row g-5">
                <div className="col-12 col-sm-6 col-lg-12">
                  <div className="border-start ps-4">
                    <i className="fa fa-award fa-3x text-success mb-3"></i>
                    <h4 className="mb-3">Award Winning</h4>
                    <span>
                      Clita erat ipsum et lorem et sit, sed stet lorem sit clita
                      duo justo magna
                    </span>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-lg-12">
                  <div className="border-start ps-4">
                    <i className="fa fa-users fa-3x text-success mb-3"></i>
                    <h4 className="mb-3">Dedicated Team</h4>
                    <span>
                      Clita erat ipsum et lorem et sit, sed stet lorem sit clita
                      duo justo magna
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* About End */}

      {/* Facts Start */}
      <div
        className="container-fluid facts my-5 py-5 parallax-bg"
        style={{
          backgroundImage:
            "linear-gradient(rgba(15, 66, 41, 0.7), rgba(15, 66, 41, 0.7)), url('img/carousel1.jpg')",
        }}
      >
        <div className="container py-5">
          <div className="row g-5">
            <div className="col-sm-6 col-lg-3 text-center">
              <h1 className="display-4 text-white">11</h1>
              <span className="fs-5 fw-semi-bold text-light">
                Happy Clients
              </span>
            </div>

            <div className="col-sm-6 col-lg-3 text-center">
              <h1 className="display-4 text-white">12</h1>
              <span className="fs-5 fw-semi-bold text-light">
                Garden Completed
              </span>
            </div>

            <div className="col-sm-6 col-lg-3 text-center">
              <h1 className="display-4 text-white">13</h1>
              <span className="fs-5 fw-semi-bold text-light">
                Dedicated Staff
              </span>
            </div>

            <div className="col-sm-6 col-lg-3 text-center">
              <h1 className="display-4 text-white">14</h1>
              <span className="fs-5 fw-semi-bold text-light">
                Awards Achieved
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* Facts End */}

      {/* Features Start */}
      <div className="container-xxl py-5">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6 wow fadeInUp" data-wow-delay="0.1s">
              <p className="fs-5 fw-bold text-success">Why Choosing Us!</p>
              <h1 className="display-5 mb-4">
                Few Reasons Why People Choosing Us!
              </h1>
              <p className="mb-4">
                We provide reliable, high-quality services tailored to your
                needs. With years of experience and a dedicated team, we focus
                on delivering excellent results, customer satisfaction, and
                long-lasting value.
              </p>
              <a className="btn btn-success py-3 px-4" href="#">
                Explore More
              </a>
            </div>

            <div className="col-lg-6">
              <div className="row g-4 align-items-center">
                <div className="col-md-6">
                  <div className="row g-4">
                    <div className="col-12 wow fadeIn" data-wow-delay="0.3s">
                      <div
                        className="text-center rounded py-5 px-4"
                        style={{ boxShadow: "0 0 45px rgba(0,0,0,.08)" }}
                      >
                        <div
                          className="btn-square bg-light rounded-circle mx-auto mb-4"
                          style={{ width: "90px", height: "90px" }}
                        >
                          <i className="fa fa-check fa-3x text-success"></i>
                        </div>
                        <h4 className="mb-0">100% Satisfaction</h4>
                      </div>
                    </div>

                    <div className="col-12 wow fadeIn" data-wow-delay="0.5s">
                      <div
                        className="text-center rounded py-5 px-4"
                        style={{ boxShadow: "0 0 45px rgba(0,0,0,.08)" }}
                      >
                        <div
                          className="btn-square bg-light rounded-circle mx-auto mb-4"
                          style={{ width: "90px", height: "90px" }}
                        >
                          <i className="fa fa-users fa-3x text-success"></i>
                        </div>
                        <h4 className="mb-0">Dedicated Team</h4>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 wow fadeIn" data-wow-delay="0.7s">
                  <div
                    className="text-center rounded py-5 px-4"
                    style={{ boxShadow: "0 0 45px rgba(0,0,0,.08)" }}
                  >
                    <div
                      className="btn-square bg-light rounded-circle mx-auto mb-4"
                      style={{ width: "90px", height: "90px" }}
                    >
                      <i className="fa fa-tools fa-3x text-success"></i>
                    </div>
                    <h4 className="mb-0">Modern Equipment</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Features End */}

      {/* Service Start */}
      <div className="container-xxl py-5">
        <div className="container">
          <div
            className="text-center mx-auto wow fadeInUp"
            data-wow-delay="0.1s"
            style={{ maxWidth: "500px" }}
          >
            <p className="fs-5 fw-bold text-success">Our Services</p>
            <h1 className="display-5 mb-5">Services That We Offer For You</h1>
          </div>

          <div className="row g-4">
            <div
              className="col-lg-4 col-md-6 wow fadeInUp"
              data-wow-delay="0.1s"
            >
              <div className="service-item rounded d-flex h-100">
                <div className="service-img rounded">
                  <img
                    className="img-fluid"
                    src="img/service-1.jpg"
                    alt="Landscaping"
                  />
                </div>
                <div className="service-text rounded p-5">
                  <div className="btn-square rounded-circle mx-auto mb-3">
                    <img
                      className="img-fluid"
                      src="img/icon/icon-3.png"
                      alt="Icon"
                    />
                  </div>
                  <h4 className="mb-3">Landscaping</h4>
                  <p className="mb-4">
                    We design and create beautiful outdoor spaces that enhance
                    the look and value of your property.
                  </p>
                  <a className="btn btn-sm" href="#">
                    <i className="fa fa-plus text-success me-2"></i>Read More
                  </a>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 wow fadeInUp"
              data-wow-delay="0.3s"
            >
              <div className="service-item rounded d-flex h-100">
                <div className="service-img rounded">
                  <img
                    className="img-fluid"
                    src="img/service-2.jpg"
                    alt="Pruning plants"
                  />
                </div>
                <div className="service-text rounded p-5">
                  <div className="btn-square rounded-circle mx-auto mb-3">
                    <img
                      className="img-fluid"
                      src="img/icon/icon-6.png"
                      alt="Icon"
                    />
                  </div>
                  <h4 className="mb-3">Pruning Plants</h4>
                  <p className="mb-4">
                    Regular and professional pruning to keep your plants healthy
                    and well-shaped.
                  </p>
                  <a className="btn btn-sm" href="#">
                    <i className="fa fa-plus text-success me-2"></i>Read More
                  </a>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 wow fadeInUp"
              data-wow-delay="0.5s"
            >
              <div className="service-item rounded d-flex h-100">
                <div className="service-img rounded">
                  <img
                    className="img-fluid"
                    src="img/service-3.jpg"
                    alt="Irrigation & Drainage"
                  />
                </div>
                <div className="service-text rounded p-5">
                  <div className="btn-square rounded-circle mx-auto mb-3">
                    <img
                      className="img-fluid"
                      src="img/icon/icon-5.png"
                      alt="Icon"
                    />
                  </div>
                  <h4 className="mb-3">Irrigation & Drainage</h4>
                  <p className="mb-4">
                    Efficient irrigation and drainage systems to ensure proper
                    water flow and plant growth.{" "}
                  </p>
                  <a className="btn btn-sm" href="#">
                    <i className="fa fa-plus text-success me-2"></i>Read More
                  </a>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 wow fadeInUp"
              data-wow-delay="0.1s"
            >
              <div className="service-item rounded d-flex h-100">
                <div className="service-img rounded">
                  <img
                    className="img-fluid"
                    src="img/service-4.jpg"
                    alt="Garden Maintenance"
                  />
                </div>
                <div className="service-text rounded p-5">
                  <div className="btn-square rounded-circle mx-auto mb-3">
                    <img
                      className="img-fluid"
                      src="img/icon/icon-4.png"
                      alt="Icon"
                    />
                  </div>
                  <h4 className="mb-3">Garden Maintenance</h4>
                  <p className="mb-4">
                    Complete garden care services to keep your outdoor space
                    fresh, green, and attractive all year round.{" "}
                  </p>
                  <a className="btn btn-sm" href="#">
                    <i className="fa fa-plus text-success me-2"></i>Read More
                  </a>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 wow fadeInUp"
              data-wow-delay="0.3s"
            >
              <div className="service-item rounded d-flex h-100">
                <div className="service-img rounded">
                  <img
                    className="img-fluid"
                    src="img/service-5.jpg"
                    alt="Green Technology"
                  />
                </div>
                <div className="service-text rounded p-5">
                  <div className="btn-square rounded-circle mx-auto mb-3">
                    <img
                      className="img-fluid"
                      src="img/icon/icon-8.png"
                      alt="Icon"
                    />
                  </div>
                  <h4 className="mb-3">Green Technology</h4>
                  <p className="mb-4">
                    Eco-friendly solutions using modern green technologies to
                    protect the environment.
                  </p>
                  <a className="btn btn-sm" href="#">
                    <i className="fa fa-plus text-success me-2"></i>Read More
                  </a>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 wow fadeInUp"
              data-wow-delay="0.5s"
            >
              <div className="service-item rounded d-flex h-100">
                <div className="service-img rounded">
                  <img
                    className="img-fluid"
                    src="img/service-6.jpg"
                    alt="Urban Gardening"
                  />
                </div>
                <div className="service-text rounded p-5">
                  <div className="btn-square rounded-circle mx-auto mb-3">
                    <img
                      className="img-fluid"
                      src="img/icon/icon-2.png"
                      alt="Icon"
                    />
                  </div>
                  <h4 className="mb-3">Urban Gardening</h4>
                  <p className="mb-4">
                    Smart gardening solutions for small and urban spaces,
                    bringing greenery into city life.{" "}
                  </p>
                  <a className="btn btn-sm" href="#">
                    <i className="fa fa-plus text-success me-2"></i>Read More
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Service End */}

      {/* Quote Start */}
      <div
        className="container-fluid quote my-5 py-5"
        style={{
          background:
            "linear-gradient(rgba(15, 66, 41, .7), rgba(15, 66, 41, .7)), url('img/carousel2.jpg') center center / cover no-repeat",
        }}
      >
        <div className="container py-5">
          <div className="row justify-content-center">
            <div className="col-lg-7">
              <div
                className="bg-white rounded p-4 p-sm-5 wow fadeIn"
                data-wow-delay="0.5s"
              >
                <h1 className="display-5 text-center mb-5">Get A Free Quote</h1>

                <div className="row g-3">
                  <div className="col-sm-6">
                    <div className="form-floating">
                      <input
                        type="text"
                        className="form-control bg-light border-0"
                        id="gname"
                        placeholder="Your Name"
                      />
                      <label htmlFor="gname">Your Name</label>
                    </div>
                  </div>

                  <div className="col-sm-6">
                    <div className="form-floating">
                      <input
                        type="email"
                        className="form-control bg-light border-0"
                        id="gmail"
                        placeholder="Your Email"
                      />
                      <label htmlFor="gmail">Your Email</label>
                    </div>
                  </div>

                  <div className="col-sm-6">
                    <div className="form-floating">
                      <input
                        type="text"
                        className="form-control bg-light border-0"
                        id="cname"
                        placeholder="Your Mobile"
                      />
                      <label htmlFor="cname">Your Mobile</label>
                    </div>
                  </div>

                  <div className="col-sm-6">
                    <div className="form-floating">
                      <input
                        type="text"
                        className="form-control bg-light border-0"
                        id="cage"
                        placeholder="Service Type"
                      />
                      <label htmlFor="cage">Service Type</label>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="form-floating">
                      <textarea
                        className="form-control bg-light border-0"
                        placeholder="Leave a message here"
                        id="message"
                        style={{ height: "100px" }}
                      ></textarea>
                      <label htmlFor="message">Message</label>
                    </div>
                  </div>

                  <div className="col-12 text-center">
                    <button className="btn btn-success py-3 px-4" type="submit">
                      Submit Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Quote End */}

      {/* Projects Start */}
      <div className="container-xxl py-5">
        <div className="container">
          <div
            className="text-center mx-auto wow fadeInUp"
            data-wow-delay="0.1s"
            style={{ maxWidth: "500px" }}
          >
            <p className="fs-5 fw-bold text-success">Our Projects</p>
            <h1 className="display-5 mb-5">Some Of Our Wonderful Projects</h1>
          </div>

          <div className="row wow fadeInUp" data-wow-delay="0.3s">
            <div className="col-12 text-center">
              <ul className="list-inline rounded mb-5" id="portfolio-flters">
                <li className="mx-2 active" data-filter="*">
                  All
                </li>
                <li className="mx-2" data-filter=".first">
                  Complete Projects
                </li>
                <li className="mx-2" data-filter=".second">
                  Ongoing Projects
                </li>
              </ul>
            </div>
          </div>

          <div className="row g-4 portfolio-container">
            <div
              className="col-lg-4 col-md-6 portfolio-item first wow fadeInUp"
              data-wow-delay="0.1s"
            >
              <div className="portfolio-inner rounded">
                <img
                  className="img-fluid"
                  src="img/service-1.jpg"
                  alt="Landscaping"
                />
                <div className="portfolio-text">
                  <h4 className="text-white mb-4">Landscaping</h4>
                  <div className="d-flex">
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="img/service-1.jpg"
                    >
                      <i className="fa fa-eye"></i>
                    </a>
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="#"
                    >
                      <i className="fa fa-link"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 portfolio-item second wow fadeInUp"
              data-wow-delay="0.3s"
            >
              <div className="portfolio-inner rounded">
                <img
                  className="img-fluid"
                  src="img/service-2.jpg"
                  alt="Pruning Plants"
                />
                <div className="portfolio-text">
                  <h4 className="text-white mb-4">Pruning Plants</h4>
                  <div className="d-flex">
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="img/service-2.jpg"
                    >
                      <i className="fa fa-eye"></i>
                    </a>
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="#"
                    >
                      <i className="fa fa-link"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 portfolio-item first wow fadeInUp"
              data-wow-delay="0.5s"
            >
              <div className="portfolio-inner rounded">
                <img
                  className="img-fluid"
                  src="img/service-3.jpg"
                  alt="Irrigation & Drainage"
                />
                <div className="portfolio-text">
                  <h4 className="text-white mb-4">Irrigation & Drainage</h4>
                  <div className="d-flex">
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="img/service-3.jpg"
                    >
                      <i className="fa fa-eye"></i>
                    </a>
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="#"
                    >
                      <i className="fa fa-link"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 portfolio-item second wow fadeInUp"
              data-wow-delay="0.1s"
            >
              <div className="portfolio-inner rounded">
                <img
                  className="img-fluid"
                  src="img/service-4.jpg"
                  alt="Garden Maintenance"
                />
                <div className="portfolio-text">
                  <h4 className="text-white mb-4">Garden Maintenance</h4>
                  <div className="d-flex">
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="img/service-4.jpg"
                    >
                      <i className="fa fa-eye"></i>
                    </a>
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="#"
                    >
                      <i className="fa fa-link"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 portfolio-item first wow fadeInUp"
              data-wow-delay="0.3s"
            >
              <div className="portfolio-inner rounded">
                <img
                  className="img-fluid"
                  src="img/service-5.jpg"
                  alt="Green Technology"
                />
                <div className="portfolio-text">
                  <h4 className="text-white mb-4">Green Technology</h4>
                  <div className="d-flex">
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="img/service-5.jpg"
                    >
                      <i className="fa fa-eye"></i>
                    </a>
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="#"
                    >
                      <i className="fa fa-link"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 portfolio-item second wow fadeInUp"
              data-wow-delay="0.5s"
            >
              <div className="portfolio-inner rounded">
                <img
                  className="img-fluid"
                  src="img/service-6.jpg"
                  alt="Urban Gardening"
                />
                <div className="portfolio-text">
                  <h4 className="text-white mb-4">Urban Gardening</h4>
                  <div className="d-flex">
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="img/service-6.jpg"
                    >
                      <i className="fa fa-eye"></i>
                    </a>
                    <a
                      className="btn btn-lg-square rounded-circle mx-2"
                      href="#"
                    >
                      <i className="fa fa-link"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Projects End */}

      {/* Team Start */}
      <div className="container-xxl py-5">
        <div className="container">
          <div
            className="text-center mx-auto wow fadeInUp"
            data-wow-delay="0.1s"
            style={{ maxWidth: "500px" }}
          >
            <p className="fs-5 fw-bold text-success">Our Team</p>
            <h1 className="display-5 mb-5">
              Dedicated & Experienced Team Members
            </h1>
          </div>

          <div className="row g-4">
            <div
              className="col-lg-4 col-md-6 wow fadeInUp"
              data-wow-delay="0.1s"
            >
              <div className="team-item rounded">
                <img
                  className="img-fluid"
                  src="img/gardener-1.png"
                  alt="Doris Jordan"
                />
                <div className="team-text">
                  <h4 className="mb-0">Doris Jordan</h4>
                  <p className="text-success">Landscape Designer</p>
                  <div className="team-social d-flex">
                    <a className="btn btn-square rounded-circle me-2" href="#">
                      <i className="fab fa-facebook-f"></i>
                    </a>
                    <a className="btn btn-square rounded-circle me-2" href="#">
                      <i className="fab fa-twitter"></i>
                    </a>
                    <a className="btn btn-square rounded-circle me-2" href="#">
                      <i className="fab fa-instagram"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 wow fadeInUp"
              data-wow-delay="0.3s"
            >
              <div className="team-item rounded">
                <img
                  className="img-fluid"
                  src="img/gardener-2.png"
                  alt="Johnny Ramirez"
                />
                <div className="team-text">
                  <h4 className="mb-0">Diana Wagner</h4>
                  <p className="text-success">Garden Designer</p>
                  <div className="team-social d-flex">
                    <a className="btn btn-square rounded-circle me-2" href="#">
                      <i className="fab fa-facebook-f"></i>
                    </a>
                    <a className="btn btn-square rounded-circle me-2" href="#">
                      <i className="fab fa-twitter"></i>
                    </a>
                    <a className="btn btn-square rounded-circle me-2" href="#">
                      <i className="fab fa-instagram"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="col-lg-4 col-md-6 wow fadeInUp"
              data-wow-delay="0.5s"
            >
              <div className="team-item rounded">
                <img
                  className="img-fluid"
                  src="img/gardener-3.png"
                  alt="Diana Wagner"
                />
                <div className="team-text">
                  <h4 className="mb-0">Johnny Ramirez</h4>
                  <p className="text-success">Senior Gardener</p>
                  <div className="team-social d-flex">
                    <a className="btn btn-square rounded-circle me-2" href="#">
                      <i className="fab fa-facebook-f"></i>
                    </a>
                    <a className="btn btn-square rounded-circle me-2" href="#">
                      <i className="fab fa-twitter"></i>
                    </a>
                    <a className="btn btn-square rounded-circle me-2" href="#">
                      <i className="fab fa-instagram"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Team End */}

      {/* Testimonial Start */}
      <div className="container-xxl py-5">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-5 wow fadeInUp" data-wow-delay="0.1s">
              <p className="fs-5 fw-bold text-success">Testimonial</p>
              <h1 className="display-5 mb-5">What Our Clients Say About Us!</h1>
              <p className="mb-4">
                Our clients appreciate our quality work, dedication, and
                reliable service. Their feedback reflects our commitment to
                excellence and customer satisfaction.
              </p>
              <a className="btn btn-success py-3 px-4" href="#">
                See More
              </a>
            </div>

            <div className="col-lg-7 wow fadeInUp" data-wow-delay="0.5s">
              <div className="owl-carousel testimonial-carousel">
                <div className="testimonial-item">
                  <img
                    className="img-fluid rounded mb-3"
                    src="img/testimonial-1.jpg"
                    alt="Client 1"
                  />
                  <p className="fs-5">
                    Dolores sed duo clita tempor justo dolor et stet lorem.
                  </p>
                  <h4>Client Name</h4>
                  <span>Profession</span>
                </div>

                <div className="testimonial-item">
                  <img
                    className="img-fluid rounded mb-3"
                    src="img/testimonial-2.jpg"
                    alt="Client 2"
                  />
                  <p className="fs-5">
                    Dolores sed duo clita tempor justo dolor et stet lorem.
                  </p>
                  <h4>Client Name</h4>
                  <span>Profession</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Testimonial End */}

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
}

export default Home;