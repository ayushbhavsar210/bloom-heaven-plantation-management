import React from "react";

function Topbar() {
  return (
    <div
      className="container-fluid text-light px-0 py-2"
      style={{ backgroundColor: "#233F26" }}
    >
      <div className="row gx-0 d-none d-lg-flex">
        <div className="col-lg-7 px-5 text-start">
          <a
            href="tel:+917041054335"
            className="me-4 fs-5 text-light text-decoration-none"
          >
            <i className="fa fa-phone-alt me-2"></i>+91 7041054335
          </a>
          <a
            href="mailto:bloomheaven2533@gmail.com"
            className="fs-5 text-light text-decoration-none"
          >
            <i className="far fa-envelope me-2"></i>bloomheaven2533@gmail.com
          </a>
        </div>
        <div className="col-lg-5 px-5 fs-5 text-end">
          Follow Us:
          {/* <a className="btn btn-link text-light">
            <i className="fab fa-facebook-f"></i>
          </a>
          <a className="btn btn-link text-light">
            <i className="fab fa-twitter"></i>
          </a> */}
          <a
            className="btn btn-link text-light"
            href="https://www.instagram.com/dhwaniii_2533/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <i className="fab fa-instagram"></i>
          </a>
        </div>
      </div>
    </div>
  );
}

export default Topbar;
