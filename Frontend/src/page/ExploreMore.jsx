// src/pages/ExploreMore.jsx
import Topbar from '../components/Topbar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import React from "react";

function ExploreMore() {

  return (
    <>
      <Topbar />
      <Navbar />
    <div className="container py-5">
      <div className="text-center mb-5">
        <h1 className="display-4 text-success">Explore More About Bloom Haven</h1>
        <p className="lead">
          Discover how we transform homes into beautiful green spaces.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-md-4">
          <div className="card h-100 shadow">
            <img src="/img/service-1.jpg" className="card-img-top" alt="Design" />
            <div className="card-body">
              <h5 className="card-title">Creative Garden Design</h5>
              <p className="card-text">
                Customized garden designs that match your lifestyle and space.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card h-100 shadow">
            <img src="/img/service-4.jpg" className="card-img-top" alt="Maintenance" />
            <div className="card-body">
              <h5 className="card-title">Professional Maintenance</h5>
              <p className="card-text">
                Regular care to keep your garden healthy and attractive.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card h-100 shadow">
            <img src="/img/service-6.jpg" className="card-img-top" alt="Urban" />
            <div className="card-body">
              <h5 className="card-title">Urban Gardening</h5>
              <p className="card-text">
                Smart green solutions for balconies, terraces, and small spaces.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center mt-5">
        <a href="/contact" className="btn btn-success btn-lg">
          Get Started Today
        </a>
      </div>
    </div>
    <Footer />
    </>
  );
}

export default ExploreMore;
