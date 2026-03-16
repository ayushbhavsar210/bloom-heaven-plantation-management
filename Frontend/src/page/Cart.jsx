import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Topbar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  const [customer, setCustomer] = useState({
    name: "",
    address: "",
    paymentMethod: "Cash",
    upiId: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("gardenCart")) || [];
    setCart(storedCart);
  }, []);

  const updateQuantity = (id, amount) => {
    const updated = cart
      .map(item =>
        item.id === id
          ? { ...item, quantity: item.quantity + amount }
          : item
      )
      .filter(item => item.quantity > 0);

    setCart(updated);
    localStorage.setItem("gardenCart", JSON.stringify(updated));
  };

  const getTotal = () =>
    cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleChange = e => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
  };

  // ------------------- INVOICE -------------------
  const generateInvoice = (order) => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Bloom Haven - Invoice", 14, 20);

    doc.setFontSize(12);
    doc.text(`Customer: ${order.customer.name}`, 14, 35);
    doc.text(`Address: ${order.customer.address}`, 14, 42);
    doc.text(`Payment: ${order.customer.paymentMethod}`, 14, 49);
    doc.text(`Date: ${order.date}`, 14, 56);

    const tableData = order.items.map(item => [
      item.title,
      item.quantity,
      `₹ ${item.price}`,
      `₹ ${item.price * item.quantity}`,
    ]);

    autoTable(doc, {
      startY: 65,
      head: [["Service", "Qty", "Price", "Total"]],
      body: tableData,
    });

    doc.text(
      `Grand Total: ₹ ${order.total}`,
      14,
      doc.lastAutoTable.finalY + 10
    );

    doc.save(`Invoice-${order.id}.pdf`);
  };

  // ------------------- UPI VALIDATION -------------------
  const validateUPI = (upi) => {
    const upiRegex = /^[\w.-]+@[\w]+$/;
    return upiRegex.test(upi);
  };

  // ------------------- CHECKOUT -------------------
  const handleCheckout = () => {
    if (!customer.name || !customer.address) {
      alert("Please fill customer details");
      return;
    }

    if (customer.paymentMethod === "UPI") {
      if (!customer.upiId) {
        alert("Please enter UPI ID");
        return;
      }

      if (!validateUPI(customer.upiId)) {
        alert("Invalid UPI ID format (example: name@upi)");
        return;
      }
    }

    if (cart.length === 0) {
      alert("Cart is empty!");
      return;
    }

    // Simulate payment processing
    setLoading(true);

    setTimeout(() => {
      const orders =
        JSON.parse(localStorage.getItem("gardenOrders")) || [];

      const newOrder = {
        id: Date.now(),
        items: cart,
        total: getTotal(),
        date: new Date().toLocaleString(),
        status: "Completed",
        customer,
      };

      orders.push(newOrder);

      localStorage.setItem("gardenOrders", JSON.stringify(orders));
      localStorage.removeItem("gardenCart");

      generateInvoice(newOrder);

      setLoading(false);

      alert("Payment Successful via " + customer.paymentMethod);

      navigate("/");
    }, 2000); // 2 sec payment simulation
  };

  return (
    <>
      <Topbar />
      <Navbar />

      <div className="container py-5">
        <h2 className="mb-4">Checkout</h2>

        {cart.length === 0 ? (
          <h5>Cart is Empty</h5>
        ) : (
          <>
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {cart.map(item => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>₹ {item.price}</td>
                    <td>{item.quantity}</td>
                    <td>₹ {item.price * item.quantity}</td>
                    <td>
                      <button
                        className="btn btn-success btn-sm me-2"
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        +
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => updateQuantity(item.id, -1)}
                      >
                        -
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h5>Total: ₹ {getTotal()}</h5>

            <hr />

            <h4>Customer Details</h4>

            <input
              type="text"
              name="name"
              placeholder="Customer Name"
              className="form-control mb-2"
              onChange={handleChange}
            />

            <textarea
              name="address"
              placeholder="Address"
              className="form-control mb-2"
              onChange={handleChange}
            />

            <select
              name="paymentMethod"
              className="form-control mb-2"
              onChange={handleChange}
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
            </select>

            {/* Show UPI input only if selected */}
            {customer.paymentMethod === "UPI" && (
              <input
                type="text"
                name="upiId"
                placeholder="Enter UPI ID (example@upi)"
                className="form-control mb-3"
                onChange={handleChange}
              />
            )}

            <button
              className="btn btn-primary"
              onClick={handleCheckout}
              disabled={loading}
            >
              {loading ? "Processing Payment..." : "Pay & Place Order"}
            </button>
          </>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Cart;
