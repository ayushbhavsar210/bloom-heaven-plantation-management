import React from "react";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./HomeGardenGallery.css";

const HomeGardenGallery = () => {

  const images = [
    "/img/home-1.jpg",
    "/img/home-2.jpg",
    "/img/home-3.jpg",
    "/img/home-4.jpg",
    "/img/home-5.jpg",
    "/img/home-6.jpg",
  ];

  return (
    <>
      <Topbar />
      <Navbar />

      <div className="home-gallery-container">
        <h2 className="home-title">
          Home Garden Gallery
        </h2>

        <p className="home-subtitle">
          Beautiful and peaceful home garden designs for modern living
        </p>

        <div className="home-grid">
          {images.map((img, index) => (
            <div className="home-card" key={index}>
              <img src={img} alt={`Home Garden ${index + 1}`} />
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default HomeGardenGallery;
