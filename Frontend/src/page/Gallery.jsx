import React from "react";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Gallery.css";

const Gallery = () => {
  const images = [
    "/img/roof-11.jpg",
    "/img/roof-2.jpg",
    "/img/roof-3.jpg",
    "/img/roof-4.jpg",
    "/img/roof-5.jpg",
    "/img/roof-6.jpg",
  ];

  return (
    <>
      <Topbar />
      <Navbar />

      <div className="gallery-container">
        <h2 className="gallery-title">Rooftop Garden Gallery</h2>

        <div className="gallery-grid">
          {images.map((img, index) => (
            <div className="gallery-card" key={index}>
              <img src={img} alt={`Rooftop Garden ${index + 1}`} />
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Gallery;
