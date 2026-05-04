import { useEffect, useState } from "react";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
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
    
  
    <div className="container-fluid px-0 overflow-hidden">
       <Topbar />
      <Navbar />
      
      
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
              <h1 className="display-1 text-success mb-0">2</h1>
              <p className="text-success mb-4 fw-bold">Years of Experience</p>
              <h1 className="display-5 mb-4">We Make Your Home Like A Garden</h1>
              <p className="mb-4">The work was completed with great care and attention to detail. Each step was properly planned to ensure quality, balance, and long-lasting results.
              </p>
              <a className="btn btn-success py-3 px-5" href="">Explore More</a>
            </div>
            <div className="col-lg-3 col-md-12 wow fadeInUp" data-wow-delay="0.5s">
              <div className="row g-5">
                <div className="col-12 col-sm-6 col-lg-12">
                  <div className="border-start border-4 border-success ps-4">
                    <i className="fa fa-award fa-3x text-success mb-3"></i>
                    <h4 className="mb-3">Award Winning</h4>
                    <span>We have been recognized for excellence due to our commitment to quality, creativity, and outstanding results delivered in every project.</span>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-lg-12">
                  <div className="border-start border-4 border-success ps-4">
                    <i className="fa fa-users fa-3x text-success mb-3"></i>
                    <h4 className="mb-3">Dedicated Team</h4>
                    <span>Our skilled and passionate team works with dedication and care to ensure the best service and complete customer satisfaction.</span>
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
                        <img className="img-fluid" src="img/gardener-5.png" alt="" />
                        <div className="team-text">
                            <h4 className="mb-0">Mahi Patel</h4>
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
                        <img className="img-fluid" src="img/gardener-6.png" alt="" />
                        <div className="team-text">
                            <h4 className="mb-0">Riya Patel</h4>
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
                        <img className="img-fluid" src="img/gardener-7.png" alt="" />
                        <div className="team-text">
                            <h4 className="mb-0">Priya Patel</h4>
                            <p className="text-success">Supervisor</p>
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
             <Footer />
    </div>
  );
};

export default About;