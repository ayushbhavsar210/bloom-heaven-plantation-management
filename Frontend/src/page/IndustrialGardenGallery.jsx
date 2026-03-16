import React from "react";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./IndustrialGardenGallery.css";

const IndustrialGardenGallery = () => {

  const images = [
    "/img/office-1.jpg",
    "/img/office-2.jpg",
    "/img/office-3.jpg",
    "/img/office-4.jpg",
    "/img/office-5.jpg",
    "/img/office-6.jpg",
  ];

  return (
    <>
      <Topbar />
      <Navbar />

      <div className="industrial-gallery-container">
        <h2 className="industrial-title">
          Industrial Garden Gallery
        </h2>

        <p className="industrial-subtitle">
          Modern green spaces designed for offices, institutions and commercial environments
        </p>

        <div className="industrial-grid">
          {images.map((img, index) => (
            <div className="industrial-card" key={index}>
              <img src={img} alt={`Industrial Garden ${index + 1}`} />
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default IndustrialGardenGallery;
