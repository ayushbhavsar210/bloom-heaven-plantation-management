import React, { useState, useEffect } from "react";
import Topbar from "../../components/Topbar";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const VerticalWall = () => {
  const images = [
    "/img/projects/vertical-1.jpg",
    "/img/projects/vertical-2.jpg",
    "/img/projects/vertical-3.jpg",
    "/img/projects/vertical-4.jpg",
    "/img/projects/vertical-9.png",
    "/img/projects/vertical-6.jpg",
    "/img/projects/vertical-7.jpg",
    "/img/projects/vertical-8.jpg",

  ];

  const [current, setCurrent] = useState(0);

  // Auto Slider
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [images.length]);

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
            Vertical Wall Projects
          </h1>
          <p style={{ color: "#555", marginTop: "10px" }}>
            Modern Green Wall Solutions for Smart & Sustainable Spaces
          </p>
        </div>

        {/* SLIDER */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "600px",
            overflow: "hidden",
            borderRadius: "15px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
            marginBottom: "60px",
          }}
        >
          <img
            src={images[current]}
            alt="Vertical Wall"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "all 1s ease-in-out",
            }}
          />

          {/* Previous */}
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

          {/* Next */}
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
              About Our Vertical Wall Designs
            </h2>

            <p style={{ lineHeight: "1.7", marginBottom: "20px" }}>
              Vertical wall gardens transform empty walls into vibrant
              green installations. Our green wall systems improve air
              quality, reduce heat, and enhance interior and exterior
              aesthetics with minimal space usage.
            </p>

            <ul style={{ lineHeight: "1.8" }}>
              <li>✔ Indoor & Outdoor Green Walls</li>
              <li>✔ Automated Irrigation System</li>
              <li>✔ Space-Saving Modern Design</li>
              <li>✔ Air Purifying Plant Selection</li>
              <li>✔ Low Maintenance Structure</li>
            </ul>
          </div>

          {/* SIDE IMAGE */}
          <div style={{ flex: 1, minWidth: "300px" }}>
            <img
              src="/img/projects/vertical-9.png"
              alt="Vertical Wall Work"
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

        {/* GALLERY GRID */}
        <div style={{ marginTop: "70px" }}>
          <h2
            style={{
              textAlign: "center",
              color: "#2e7d32",
              marginBottom: "30px",
            }}
          >
            Vertical Wall Gallery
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

export default VerticalWall;
