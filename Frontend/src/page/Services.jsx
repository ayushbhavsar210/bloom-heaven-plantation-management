import React, { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const services = [
  {
    id: 1,
    title: "Garden Maintenance",
    price: 5000,
    img: "/img/service-1.jpg",
    steps: [
      "Inspect plants, soil, and garden area",
      "Remove weeds and dry leaves",
      "Water plants and apply organic fertilizers",
    ],
  },
  {
    id: 2,
    title: "Lawn Care",
    price: 4000,
    img: "/img/service-2.jpg",
    steps: [
      "Mow grass evenly",
      "Trim edges and remove weeds",
      "Apply fertilizers and pest control if required",
    ],
  },
  {
    id: 3,
    title: "Plantation Services",
    price: 6000,
    img: "/img/service-3.jpg",
    steps: [
      "Select suitable plants for the space",
      "Prepare soil with nutrients",
      "Plant and water properly",
    ],
  },
  {
    id: 4,
    title: "Irrigation Management",
    price: 7000,
    img: "/img/service-4.jpg",
    steps: [
      "Analyze water requirement",
      "Install drip or sprinkler system",
      "Schedule watering cycles",
    ],
  },
  {
    id: 5,
    title: "Pruning & Trimming",
    price: 3500,
    img: "/img/service-5.jpg",
    steps: [
      "Identify damaged branches",
      "Trim plants carefully",
      "Shape plants for better growth",
    ],
  },
  {
    id: 6,
    title: "Seasonal Care",
    price: 4500,
    img: "/img/service-6.jpg",
    steps: [
      "Identify seasonal plant needs",
      "Apply season-specific care",
      "Protect plants from climate stress",
    ],
  },
];

function Services() {
  const navigate = useNavigate();
  const location = useLocation();

  // check user panel
  const isUserPage = location.pathname.startsWith("/user");

  /* STEP ANIMATION */
  useEffect(() => {
    const items = document.querySelectorAll(".step-item");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
          }
        });
      },
      { threshold: 0.2 }
    );

    items.forEach((item) => observer.observe(item));

    return () => {
      items.forEach((item) => observer.unobserve(item));
    };
  }, []);

  /* ADD TO CART */
  const handleAddToCart = (service) => {
    const existingCart =
      JSON.parse(localStorage.getItem("gardenCart")) || [];

    const existingItem = existingCart.find(
      (item) => item.id === service.id
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      existingCart.push({
        id: service.id,
        title: service.title,
        price: service.price,
        img: service.img,
        quantity: 1,
      });
    }

    localStorage.setItem("gardenCart", JSON.stringify(existingCart));

    navigate("/cart");
  };

  return (
    <>
      {/* Guest only */}
      {!isUserPage && <Topbar />}
      {!isUserPage && <Navbar />}

      {/* HEADER */}
      <div
        style={{
          background:
            "linear-gradient(rgba(15,66,41,.75), rgba(15,66,41,.75)), url('/img/carousel1.jpg') center/cover",
          padding: "100px 0",
          textAlign: "center",
          color: "#fff",
        }}
      >
        <h1 style={{ fontSize: "48px", fontWeight: "700" }}>
          Our Gardening Services
        </h1>
        <p style={{ fontSize: "20px" }}>
          Step-by-Step Professional Gardening Solutions
        </p>
      </div>

      {/* SERVICE DETAILS */}
      <div className="service-detail-section">
        <div className="container">
          {services.map((service, index) => (
            <div
              className={`service-row ${
                index % 2 !== 0 ? "reverse" : ""
              }`}
              key={service.id}
            >
              <div className="service-image">
                <img src={service.img} alt={service.title} />
              </div>

              <div className="service-text">
                <h3>{service.title}</h3>

                <h5 className="price">
                  ₹ {service.price.toLocaleString()}
                </h5>

                <ul>
                  {service.steps.map((step, i) => (
                    <li
                      className="step-item"
                      style={{ transitionDelay: `${i * 0.2}s` }}
                      key={i}
                    >
                      <span>Step {i + 1}:</span> {step}
                    </li>
                  ))}
                </ul>

                <button
                  className="btn btn-success mt-3"
                  onClick={() => handleAddToCart(service)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Guest only */}
      {!isUserPage && <Footer />}

      <style>{`
        .service-detail-section {
          padding: 100px 0;
          background: #f8f9fa;
        }

        .service-row {
          display: flex;
          align-items: center;
          gap: 80px;
          margin-bottom: 70px;
        }

        .service-row.reverse {
          flex-direction: row-reverse;
        }

        .service-image img {
          width: 80%;
          max-width: 500px;
          border-radius: 20px;
          box-shadow: 0 12px 30px rgba(0,0,0,0.15);
        }

        .service-text h3 {
          color: #0f4229;
          font-weight: 700;
          margin-bottom: 10px;
        }

        .price {
          color: #198754;
          font-weight: 700;
          margin-bottom: 15px;
          font-size: 20px;
        }

        .service-text ul {
          list-style: none;
          padding: 0;
        }

        .step-item {
          opacity: 0;
          transform: translateY(25px);
          margin-bottom: 14px;
          font-size: 16px;
          color: #444;
          transition: all 0.6s ease;
        }

        .step-item.show {
          opacity: 1;
          transform: translateY(0);
        }

        .step-item span {
          color: #198754;
          font-weight: 600;
        }

        @media (max-width: 768px) {
          .service-row,
          .service-row.reverse {
            flex-direction: column;
            text-align: center;
          }

          .service-image img {
            width: 100%;
          }
        }
      `}</style>
    </>
  );
}

export default Services;