import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="navbar navbar-expand-lg bg-white navbar-light sticky-top p-0">
      <Link
        to="/"
        className="navbar-brand d-flex align-items-center px-4 px-lg-5"
      >
        <img src="/img/bloom.JPG" alt="Logo" style={{ height: "60px" }} />
        <h1 className="m-0 ms-2">Bloom Haven</h1>
      </Link>

      <button
        className="navbar-toggler me-4"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarCollapse"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse" id="navbarCollapse">
        <div className="navbar-nav ms-auto p-4 p-lg-0">
          <Link to="/" className="nav-item nav-link active">
            Home
          </Link>

          <Link to="/about" className="nav-item nav-link">
            About
          </Link>

          <Link to="/services" className="nav-item nav-link">
            Services
          </Link>

          <Link to="/project" className="nav-item nav-link">
            Projects
          </Link>

          {/* ✅ PAGES DROPDOWN */}
          <div className="nav-item dropdown">
            <span
              className="nav-link dropdown-toggle"
              role="button"
              data-bs-toggle="dropdown"
            >
              Pages
            </span>

            <div className="dropdown-menu bg-light border-0 m-0">
              <Link to="/features" className="dropdown-item">
                Features
              </Link>
              <Link to="/quote" className="dropdown-item">
                Free Quote
              </Link>
              <Link to="/team" className="dropdown-item">
                Our Team
              </Link>
              <Link to="/testimonial" className="dropdown-item">
                Testimonial
              </Link>
              <Link to="/404" className="dropdown-item">
                404 Page
              </Link>
            </div>
          </div>

          <Link to="/contact" className="nav-item nav-link">
            Contact
          </Link>
        </div>

        <Link
  to="/contact"
  className="btn btn-success py-4 px-lg-4 rounded-0 d-none d-lg-block"
>
  Get A Quote <i className="fa fa-arrow-right ms-3"></i>
</Link>

      </div>
    </nav>
  );
};

export default Navbar;
