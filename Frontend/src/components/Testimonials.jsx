import React, { useRef, useEffect } from "react";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Testimonials() {
  const scrollRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const scroll = () => {
      container.scrollLeft += 0.6;

      // Infinite loop
      if (container.scrollLeft >= container.scrollWidth / 2) {
        container.scrollLeft = 0;
      }

      animationRef.current = requestAnimationFrame(scroll);
    };

    animationRef.current = requestAnimationFrame(scroll);

    const stopScroll = () => cancelAnimationFrame(animationRef.current);
    const startScroll = () =>
      (animationRef.current = requestAnimationFrame(scroll));

    container.addEventListener("mouseenter", stopScroll);
    container.addEventListener("mouseleave", startScroll);

    return () => {
      cancelAnimationFrame(animationRef.current);
      container.removeEventListener("mouseenter", stopScroll);
      container.removeEventListener("mouseleave", startScroll);
    };
  }, []);

  const testimonials = [
    {
      img: "img/testimonial-1.jpg",
      name: "Riya Patel",
      role: "Home Owner",
      text:
        "Bloom Haven transformed our garden beautifully. The team was professional and punctual.",
    },
    {
      img: "img/testimonial-2.jpg",
      name: "Amit Shah",
      role: "Villa Owner",
      text:
        "Excellent service and great attention to detail. Our lawn looks fresh all year round.",
    },
    {
      img: "img/testimonial-3.jpg",
      name: "Neha Mehta",
      role: "Business Client",
      text:
        "Highly recommended! Plantation and irrigation service was perfectly planned.",
    },
    {
      img: "img/testimonial-4.jpg",
      name: "Manan Panchal",
      role: "Restaurant Owner",
      text:
        "Very professional gardening service. Our outdoor space looks amazing.",
    },
    {
      img: "img/testimonial-5.jpg",
      name: "Priyal Panchal",
      role: "Office Owner",
      text:
        "Great maintenance and timely service. Highly satisfied with the results.",
    },
    {
      img: "img/testimonial-6.jpg",
      name: "Krina Panchal",
      role: "Commercial Client",
      text:
        "Eco-friendly approach and excellent execution. Strongly recommended.",
    },
  ];

  return (
    <>
      <Topbar />
      <Navbar />

      {/* ===== Testimonials Section ===== */}
      <div style={{ padding: "90px 0", background: "#f8f9fa" }}>
        <div className="container">
          <div style={{ textAlign: "center", marginBottom: "80px" }}>
            <p style={{ color: "#198754", fontWeight: 1000 }}>Testimonial</p>
            <h1 style={{ fontWeight: 1000 }}>What Our Clients Say!</h1>
          </div>

          {/* Scroll Wrapper */}
          <div
            ref={scrollRef}
            style={{
              display: "flex",
              gap: "25px",
              overflow: "hidden",
              paddingBottom: "20px",
            }}
          >
            {[...testimonials, ...testimonials].map((t, i) => (
              <div
                key={i}
                style={{
                  minWidth: "320px",
                  background: "#fff",
                  borderRadius: "16px",
                  padding: "35px 25px",
                  textAlign: "center",
                  boxShadow: "0 12px 35px rgba(0,0,0,0.1)",
                  transition: "transform 0.3s ease",
                  flexShrink: 0,
                }}
              >
                <img
                  src={t.img}
                  alt={t.name}
                  style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "50%",
                    border: "4px solid #198754",
                    objectFit: "cover",
                    marginBottom: "15px",
                  }}
                />

                {/* Stars */}
                <div style={{ marginBottom: "15px" }}>
                  {[...Array(5)].map((_, j) => (
                    <i
                      key={j}
                      className="fa fa-star"
                      style={{ color: "#f5c518", margin: "0 2px" }}
                    />
                  ))}
                </div>

                <p
                  style={{
                    fontSize: "18px",
                    color: "#555",
                    lineHeight: "1.7",
                    minHeight: "80px",
                  }}
                >
                  {t.text}
                </p>

                <h5 style={{ marginTop: "15px", color: "#0f4229" }}>
                  {t.name}
                </h5>
                <span style={{ color: "#198754", fontSize: "25px" }}>
                  {t.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* ===== End Testimonials ===== */}

      <Footer />
    </>
  );
}

export default Testimonials;
