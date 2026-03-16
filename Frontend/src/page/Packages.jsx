import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const Packages = () => {
  const [packages, setPackages] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ check if page opened from user panel
  const isUserPage = location.pathname.startsWith("/user");

  useEffect(() => {
    const storedPackages = JSON.parse(localStorage.getItem("gardenPackages"));
    if (storedPackages) {
      setPackages(storedPackages);
    }
  }, []);

  const handleSelectPackage = (pkg) => {
    const currentUser = JSON.parse(localStorage.getItem("gardenUser"));

    if (!currentUser) {
      navigate("/login");
      return;
    }

    const existingBookings =
      JSON.parse(localStorage.getItem("bookings")) || [];

    const alreadyBooked = existingBookings.find(
      (b) =>
        b.service === pkg.name &&
        b.user === currentUser.username
    );

    if (alreadyBooked) {
      window.confirm("You have already booked this package.");
      return;
    }

    const bookingId = "BK" + Date.now();

    const newBooking = {
      id: bookingId,
      service: pkg.name,
      date: new Date().toLocaleDateString(),
      status: "Pending",
      amount: pkg.price,
      user: currentUser.username,
    };

    existingBookings.push(newBooking);
    localStorage.setItem("bookings", JSON.stringify(existingBookings));

    const confirm = window.confirm(
      `Booking Successful ✅\n\nBooking ID: ${bookingId}\n\nGo to My Bookings?`
    );

    if (confirm) {
      navigate("/user/bookings");
    }
  };

  return (
    <>
      {/* ✅ Show only for guest */}
      {!isUserPage && <Topbar />}
      {!isUserPage && <Navbar />}

      <div className="container-xxl py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 style={{ color: "#2e7d32" }}>
              Our Garden Packages
            </h2>
          </div>

          <div className="row g-4 justify-content-center">
            {packages.map((pkg) => (
              <div className="col-lg-4 col-md-6" key={pkg.id}>
                <div className="p-4 h-100 text-center bg-white rounded shadow">
                  <h5 className="fw-bold">{pkg.name}</h5>

                  <h2 className="text-success fw-bold">
                    ₹ {pkg.price}
                  </h2>

                  <p><strong>{pkg.duration}</strong></p>

                  <ul className="list-unstyled text-start mt-3">
                    {pkg.features &&
                      pkg.features.split(",").map((f, i) => (
                        <li key={i}>✔ {f.trim()}</li>
                      ))}
                  </ul>

                  <button
                    className="btn btn-success w-100 mt-3"
                    onClick={() => handleSelectPackage(pkg)}
                  >
                    Select Package
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ✅ Show only for guest */}
      {!isUserPage && <Footer />}
    </>
  );
};

export default Packages;