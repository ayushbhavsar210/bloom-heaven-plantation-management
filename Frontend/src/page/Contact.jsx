import { useEffect, useState } from "react";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { API_BASE } from "../utils/apiBase";

const Contact = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    mobile: "",
    message: "",
  });

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim();
    const subject = formData.subject.trim();
    const mobile = formData.mobile.trim();
    const message = formData.message.trim();

    if (!name) {
      alert("Please enter your name.");
      return;
    }

    if (!email) {
      alert("Please enter your email.");
      return;
    }

    if (!message) {
      alert("Please enter your message.");
      return;
    }

    const composedMessage = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Mobile: ${mobile || "-"}`,
      "",
      message,
    ].join("\n");

    try {
      setSubmitting(true);
      const response = await fetch(`${API_BASE}/complaints`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: name,
          subject: subject || "Contact Us Query",
          category: "Contact Us",
          message: composedMessage,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Unable to send message");
      }

      alert("Your message has been sent successfully!");
      setFormData({ name: "", email: "", subject: "", mobile: "", message: "" });
    } catch (error) {
      alert(error.message || "Unable to send message right now.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="vh-100 d-flex justify-content-center align-items-center bg-white">
        <div className="spinner-border text-success" style={{ width: "3rem", height: "3rem" }} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (

    <div className="container-fluid px-0 overflow-hidden">
      <Topbar />  
      <Navbar />
      {/* --- Page Header (SCROLLING IMAGE) --- */}
      <div 
        className="container-fluid page-header py-5 mb-5 wow fadeIn" 
        style={{ 
          background: "linear-gradient(rgba(15, 66, 41, .6), rgba(15, 66, 41, .6)), url('img/carousel1.jpg') center center no-repeat",
          backgroundSize: 'cover',
          /* KEY CHANGE: We ensure background-attachment is NOT 'fixed' so it scrolls with the page */
          backgroundAttachment: 'scroll' 
        }}
      >
        <div className="container text-center py-5">
          <h1 className="display-3 text-white mb-4 animated slideInDown">Contact Us</h1>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb justify-content-center mb-0 animated slideInDown">
              <li className="breadcrumb-item"><Link className="text-white" to="/">Home</Link></li>
              <li className="breadcrumb-item"><a className="text-white" href="#">Pages</a></li>
              <li className="breadcrumb-item active text-white-50" aria-current="page">Contact</li>
            </ol>
          </nav>
        </div>
      </div>

      {/* --- Main Contact Content --- */}
      <div className="container-xxl py-5">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-6 wow fadeIn" data-wow-delay="0.1s">
              <p className="fs-5 fw-bold text-success uppercase">Contact Us</p>
              <h1 className="display-5 mb-5 fw-bold">If You Have Any Query, Please Contact Us</h1>
              <p className="mb-4">Our team is ready to help you create the garden of your dreams. Feel free to reach out via the form below.</p>
              
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input
                        type="text"
                        className="form-control"
                        id="name"
                        placeholder="Your Name"
                        value={formData.name}
                        onChange={handleInputChange}
                      />
                      <label htmlFor="name">Your Name</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input
                        type="email"
                        className="form-control"
                        id="email"
                        placeholder="Your Email"
                        value={formData.email}
                        onChange={handleInputChange}
                      />
                      <label htmlFor="email">Your Email</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="form-floating">
                      <input
                        type="text"
                        className="form-control"
                        id="subject"
                        placeholder="Subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                      />
                      <label htmlFor="subject">Subject</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="form-floating">
                      <input
                        type="text"
                        className="form-control"
                        id="mobile"
                        placeholder="Your Mobile"
                        value={formData.mobile}
                        onChange={handleInputChange}
                      />
                      <label htmlFor="mobile">Your Mobile</label>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="form-floating">
                      <textarea
                        className="form-control"
                        placeholder="Leave a message here"
                        id="message"
                        style={{ height: "150px" }}
                        value={formData.message}
                        onChange={handleInputChange}
                      ></textarea>
                      <label htmlFor="message">Message</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <button className="btn btn-success py-3 px-5 w-100 shadow-sm" type="submit" disabled={submitting}>
                      {submitting ? "Sending..." : "Send Message"} <i className="fa fa-paper-plane ms-2"></i>
                    </button>
                  </div>
                </div>
              </form>
            </div>

            <div className="col-lg-6 wow fadeIn" data-wow-delay="0.5s">
              <div className="position-relative rounded-3 overflow-hidden h-100 shadow" style={{ minHeight: "450px" }}>
                <iframe 
                  className="position-relative w-100 h-100"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14711.23456789!2d72.92!3d22.56!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjLCsDMzJzM2LjAiTiA3MsKwNTUnMTIuMCJF!5e0!3m2!1sen!2sin!4v123456789"
                  frameBorder="0" 
                  style={{ border: 0 }} 
                  allowFullScreen="" 
                  aria-hidden="false" 
                  tabIndex="0"
                  title="Bloom Haven Location"
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Contact;