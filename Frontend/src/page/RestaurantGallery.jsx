import React from "react";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./RestaurantGallery.css";

const RestaurantGallery = () => {

  const images = [
    "/img/re-1.jpg",
    "/img/re-2.jpg",
    "/img/re-3.jpg",
    "/img/re-4.jpg",
    "/img/re-5.jpg",
    "/img/re-6.jpg",
  ];

  return (
    <>
      <Topbar />
      <Navbar />

      <div className="restaurant-gallery-container">
        <h2 className="restaurant-title">
          Restaurant Garden Gallery
        </h2>

        <p className="restaurant-subtitle">
          Beautiful outdoor and rooftop garden setups for restaurants
        </p>

        <div className="restaurant-grid">
          {images.map((img, index) => (
            <div className="restaurant-card" key={index}>
              <img src={img} alt={`Restaurant Garden ${index + 1}`} />
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default RestaurantGallery;
