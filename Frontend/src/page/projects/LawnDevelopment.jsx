import React, { useState, useEffect } from "react";
import Topbar from "../../components/Topbar";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const LawnDevelopment = () => {
  const images = [
    "/img/projects/lawn-1.jpg",
    "/img/projects/lawn-2.jpg",
    "/img/projects/lawn-3.jpg",
    "/img/projects/lawn-4.jpg",
    "/img/projects/lawn-5.jpg",
    "/img/projects/lawn-6.jpg",
    "https://i.pinimg.com/originals/13/b8/fb/13b8fb9a643382b667c38b7da55cad2f.jpg",
    "/img/projects/lawn-8.jpg",
  ];

  const [current, setCurrent] = useState(0);

  // Auto Slider
  useEffect(() => {
    const interval = setInterval(() => {
      nextSlide();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % images.length);
  };

  const prevSlide = () => {
    setCurrent((prev) =>
      prev === 0 ? images.length - 1 : prev - 1
    );
  };

  return (
    <>
      <Topbar />
      <Navbar />

      <div style={{ padding: "80px 8%", fontFamily: "Arial" }}>

        {/* TITLE */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h1 style={{ fontSize: "42px", color: "#2e7d32" }}>
            Lawn Development Projects
          </h1>
          <p style={{ color: "#555", marginTop: "10px" }}>
            Designing Beautiful, Healthy & Sustainable Green Lawns
          </p>
        </div>

        {/* SLIDER */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "650px",
            overflow: "hidden",
            borderRadius: "15px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
            marginBottom: "60px",
          }}
        >
          <img
            src={images[current]}
            alt="Lawn Development"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "opacity 1s ease-in-out",
            }}
          />

          {/* Previous Button */}
          <button
            onClick={prevSlide}
            style={{
              position: "absolute",
              top: "50%",
              left: "20px",
              transform: "translateY(-50%)",
              background: "rgba(0,0,0,0.5)",
              color: "#fff",
              border: "none",
              padding: "10px 15px",
              cursor: "pointer",
              borderRadius: "50%",
              fontSize: "18px",
            }}
          >
            ❮
          </button>

          {/* Next Button */}
          <button
            onClick={nextSlide}
            style={{
              position: "absolute",
              top: "50%",
              right: "20px",
              transform: "translateY(-50%)",
              background: "rgba(0,0,0,0.5)",
              color: "#fff",
              border: "none",
              padding: "10px 15px",
              cursor: "pointer",
              borderRadius: "50%",
              fontSize: "18px",
            }}
          >
            ❯
          </button>
        </div>

        {/* CONTENT SECTION */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "40px",
            alignItems: "center",
          }}
        >
          {/* TEXT */}
          <div style={{ flex: 1, minWidth: "300px" }}>
            <h2 style={{ color: "#2e7d32", marginBottom: "20px" }}>
              About Our Lawn Development Work
            </h2>

            <p style={{ lineHeight: "1.7", marginBottom: "20px" }}>
              Our lawn development projects focus on creating lush, vibrant,
              and long-lasting green spaces. We carefully prepare the soil,
              install premium quality turf, and design irrigation systems
              that ensure healthy grass growth throughout the year.
            </p>

            <ul style={{ lineHeight: "1.8" }}>
              <li>✔ Soil Preparation & Land Leveling</li>
              <li>✔ Premium Turf Installation</li>
              <li>✔ Automatic Irrigation Systems</li>
              <li>✔ Lawn Fertilization & Maintenance</li>
              <li>✔ Sustainable & Low Maintenance Design</li>
            </ul>
          </div>

          {/* SIDE IMAGE */}
          <div style={{ flex: 1, minWidth: "300px" }}>
            <img
              src="/img/projects/lawn-3.jpg"
              alt="Lawn Work"
              style={{
                width: "100%",
                borderRadius: "15px",
                boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
                transition: "0.5s",
              }}
              onMouseOver={(e) =>
                (e.target.style.transform = "scale(1.05)")
              }
              onMouseOut={(e) =>
                (e.target.style.transform = "scale(1)")
              }
            />
          </div>
        </div>

        {/* GALLERY SECTION */}
        <div style={{ marginTop: "70px" }}>
          <h2
            style={{
              textAlign: "center",
              color: "#2e7d32",
              marginBottom: "30px",
            }}
          >
            Lawn Development Gallery
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "20px",
            }}
          >
            {images.map((img, index) => (
              <img
                key={index}
                src={img}
                alt="Gallery"
                style={{
                  width: "100%",
                  height: "250px",
                  objectFit: "cover",
                  borderRadius: "12px",
                  boxShadow: "0 6px 15px rgba(0,0,0,0.2)",
                  transition: "0.4s",
                }}
                onMouseOver={(e) =>
                  (e.target.style.transform = "scale(1.05)")
                }
                onMouseOut={(e) =>
                  (e.target.style.transform = "scale(1)")
                }
              />
            ))}
          </div>
        </div>

      </div>

      <Footer />
    </>
  );
};

export default LawnDevelopment;
