import React, { useEffect, useState } from "react";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";   
import Footer from "../components/Footer";
import { Link } from "react-router-dom";


function Home() {


const services = [
  {
    title: "Garden Maintenance",
    desc: "Regular care, cleaning, and monitoring of  plants to keep gardens healthy and beautiful.",
    img: "img/service-1.jpg",
  },
  {
    title: "Lawn Care",
    desc: "Professional lawn mowing, grass trimming, fertilization, and weed control services.",
    img: "img/service-2.jpg",
  },
  {
    title: "Plantation Services",
    desc: "Tree, flower, and shrub plantation services for homes, offices, and open spaces.",
    img: "img/service-3.jpg",
  },
  {
    title: "Irrigation Management",
    desc: "Efficient watering solutions including drip irrigation and sprinkler systems.",
    img: "img/service-4.jpg",
  },
  {
    title: "Pruning & Trimming",
    desc: "Proper pruning and trimming to improve plant health and garden appearance.",
    img: "img/service-5.jpg",
  },
  {
    title: "Seasonal Care",
    desc: "Season-based plant care plans for summer, monsoon, and winter seasons.",
    img: "img/service-6.jpg",
  },
];
// 🌿 Load Team Data from localStorage
const [teamList, setTeamList] = useState([]);

useEffect(() => {
  const savedTeam = JSON.parse(localStorage.getItem("teamData")) || [];
  setTeamList(savedTeam);
}, []);

 return (

    <>
      <Topbar />
      <Navbar />
      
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
                    <div className="col-lg-9 text-center">
                      <h1 className="display-1 text-white mb-4 animated slideInDown">
                       “From Design to Development — We Build Greener Spaces”
                      </h1>
                      <Link to="/explore-more"
className="btn btn-success py-sm-3 px-sm-5"
>
  Explore More
</Link>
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
                    <div className="col-lg-9 text-center">
                      <h1 className="display-1 text-white mb-4 animated slideInDown">
                        “End-to-End Landscaping, Plantation & Green Care Services”
                      </h1>
                      <Link
  to="/explore-more"
  className="btn btn-success py-sm-3 px-sm-5"
>
  Explore More
</Link>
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
              <h1 className="display-1 text-success mb-0">2</h1>
              <p className="text-success mb-4">Year of Experience</p>
              <h1 className="display-5 mb-4">We Make Your Home Like A Garden</h1>
              <p className="mb-4">
                The work was completed with great care and attention to detail. Each step was properly planned to ensure quality, balance, and long-lasting results.
              </p>
              <Link
  to="/explore-more"
  className="btn btn-success py-sm-3 px-sm-5"
>
  Explore More
</Link>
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
                      We have been recognized for excellence due to our commitment to quality, creativity, and outstanding results delivered in every project.
                    </span>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-lg-12">
                  <div className="border-start ps-4">
                    <i className="fa fa-users fa-3x text-success mb-3"></i>
                    <h4 className="mb-3">Dedicated Team</h4>
                    <span>
                      Our skilled and passionate team works with dedication and care to ensure the best service and complete customer satisfaction.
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
               <Link
  to="/explore-more"
  className="btn btn-success py-sm-3 px-sm-5"
>
  Explore More
</Link>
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

     {/* ================= SERVICES TITLE ================= */}
      <div className="container text-center my-5">
        <h1 style={{ fontSize: "48px", fontWeight: "700" }}>
          Our Gardening Services
        </h1>
        <p style={{ fontSize: "18px", marginTop: "10px" }}>
          Professional & Eco-Friendly Gardening Solutions
        </p>
      </div>
      {/* ================= SERVICES SECTION ================= */}
      <div className="services-section">
        <div className="container">
          <div className="row g-4">
            {services.map((service, index) => (
              <div className="col-lg-4 col-md-6" key={index}>
                <div className="service-card">
                  <Link to="/services" className="service-img-link">
                    <div
                      className="service-img"
                      style={{ backgroundImage: `url(${service.img})` }}
                    >
                      <div className="img-overlay">View Service</div>
                    </div>
                  </Link>

                  <div className="service-content">
                    <h4>{service.title}</h4>
                    <p>{service.desc}</p>
                    <Link to="/contact" className="service-btn">
                      Get Quote
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= SERVICES CSS ================= */}
      <style>{`
        .services-section {
          padding: 80px 0;
          background-color: #f8f9fa;
        }

        .service-card {
          background: #ffffff;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s ease;
        }

        .service-card:hover {
          transform: translateY(-8px);
        }

        .service-img {
          height: 230px;
          background-size: cover;
          background-position: center;
          position: relative;
        }

        .img-overlay {
          position: absolute;
          inset: 0;
          background: rgba(15, 66, 41, 0.65);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 18px;
          font-weight: 600;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .service-img:hover .img-overlay {
          opacity: 1;
        }

        .service-content {
          padding: 25px;
          text-align: center;
        }

        .service-btn {
          display: inline-block;
          margin-top: 15px;
          padding: 10px 28px;
          background-color: #198754;
          color: #fff;
          border-radius: 30px;
          text-decoration: none;
        }
      `}</style>
    
      {/* Quote Start */}
      <div
        className="container-fluid quote my-5 py-5"
        style={{
          background:
            "linear-gradient(rgba(15, 66, 41, .7), rgba(15, 66, 41, 0.7)), url('img/carousel2.jpg') center center / cover no-repeat",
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
      
      {/* Team Start */}
{/* <div className="container-xxl py-5">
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
      {teamList.length === 0 ? (
        <div className="text-center">
          <p>No Team Members Available</p>
        </div>
      ) : (
        teamList.map((member, index) => (
          <div
            className="col-lg-4 col-md-6 wow fadeInUp"
            data-wow-delay={`${0.1 + index * 0.2}s`}
            key={member.id}
          >
            <div className="team-item rounded shadow">
              <img
                className="img-fluid"
                src={member.image}
                alt={member.name}
              />
              <div className="team-text p-3 text-center">
                <h4 className="mb-0">{member.name}</h4>
                <p className="text-success">{member.role}</p>

                <div className="team-social d-flex justify-content-center">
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
        ))
      )}
    </div>
  </div>
</div> */}
{/* Team End */}

      


      <Footer />
      
    </>
 );
}


export default Home;
