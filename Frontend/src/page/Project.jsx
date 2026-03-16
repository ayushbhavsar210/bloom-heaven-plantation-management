import React, { useState, useEffect } from "react";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";

const Project = () => {
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("*");
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const projects = [
    { id: 1, category: "first", title: "Landscaping", img: "/img/service-1.jpg" },
    { id: 2, category: "second", title: "Vertical Wall", img: "/img/service-2.jpg" },
    { id: 3, category: "first", title: "Passage Balcony", img: "/img/service-3.jpg" },
    { id: 4, category: "second", title: "Garden Maintenance", img: "/img/service-4.jpg" },
    { id: 5, category: "first", title: "Vermicompost Plant", img: "/img/service-5.jpg" },
    { id: 6, category: "second", title: "Urban Forestation", img: "/img/service-6.jpg" },
  ];

  const filteredProjects =
    filter === "*" ? projects : projects.filter((p) => p.category === filter);

  if (loading) {
    return (
      <div style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
      }}>
        <div className="spinner-border text-success" style={{ width: "3rem", height: "3rem" }} />
      </div>
    );
  }

  return (
    <>
      <Topbar />
      <Navbar />

      {/* ===== HERO SECTION ===== */}
      <div
        style={{
          background: "linear-gradient(rgba(15,66,41,.7), rgba(15,66,41,.7)), url('/img/carousel1.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          padding: "120px 0",
          textAlign: "center",
          color: "#fff"
        }}
      >
        <h1 style={{ fontSize: "48px", fontWeight: "700" }}>Our Projects</h1>
        <p>
          <Link to="/" style={{ color: "#fff", textDecoration: "none" }}>Home</Link> / Projects
        </p>
      </div>

      {/* ===== FILTER BUTTONS ===== */}
      <div style={{ padding: "80px 0", background: "#f8f9fa" }}>
        <div className="container">

          <div style={{ textAlign: "center", marginBottom: "50px" }}>
            <h2 style={{ fontWeight: "700" }}>Some Of Our Wonderful Projects</h2>
          </div>

          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <button
              onClick={() => setFilter("*")}
              style={filter === "*" ? activeBtn : normalBtn}
            >
              All
            </button>

            <button
              onClick={() => setFilter("first")}
              style={filter === "first" ? activeBtn : normalBtn}
            >
              Complete Projects
            </button>

            <button
              onClick={() => setFilter("second")}
              style={filter === "second" ? activeBtn : normalBtn}
            >
              Ongoing Projects
            </button>
          </div>

          {/* ===== PROJECT GRID ===== */}
          <div className="row">
            {filteredProjects.map((project) => (
              <div key={project.id} className="col-lg-4 col-md-6 mb-4">
                <div
                  style={{
                    borderRadius: "10px",
                    overflow: "hidden",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                    background: "#fff"
                  }}
                >
                  <div
                    style={{ position: "relative" }}
                    onMouseEnter={() => setHovered(project.id)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    <img
                      src={project.img}
                      alt={project.title}
                      style={{
                        width: "100%",
                        height: "280px",
                        objectFit: "cover",
                        transition: "0.4s"
                      }}
                    />

                    {hovered === project.id && (
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          background: "rgba(15,66,41,.7)",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          gap: "15px"
                        }}
                      >
                        <a
                          href={project.img}
                          style={iconBtn}
                        >
                          <i className="fa fa-eye"></i>
                        </a>

                        <Link
                          to={`/projects/${project.id}`}
                          style={iconBtn}
                        >
                          <i className="fa fa-link"></i>
                        </Link>
                      </div>
                    )}
                  </div>

                  <div style={{ padding: "20px", textAlign: "center" }}>
                    <h5 style={{ fontWeight: "600" }}>{project.title}</h5>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      <Footer />
    </>
  );
};

const normalBtn = {
  padding: "10px 25px",
  margin: "5px",
  border: "2px solid #198754",
  background: "transparent",
  color: "#198754",
  borderRadius: "30px",
  cursor: "pointer"
};

const activeBtn = {
  ...normalBtn,
  background: "#198754",
  color: "#fff"
};

const iconBtn = {
  width: "45px",
  height: "45px",
  background: "#fff",
  borderRadius: "50%",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  color: "#198754",
  textDecoration: "none"
};

export default Project;
