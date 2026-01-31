import { NavLink } from "react-router-dom";

const AdminSidebar = () => {
 return (
    <div style={styles.sidebar}>
      <h2 style={styles.logo}>Salon Admin</h2>
      <NavLink to="/admin" style={styles.link}>Dashboard</NavLink>
      <NavLink to="/admin/staff" style={styles.link}>Manage Staff</NavLink>
      <NavLink to="/admin/users" style={styles.link}>Manage Users</NavLink>
      <NavLink to="/admin/orders" style={styles.link}>Orders</NavLink>
      <NavLink to="/admin/reports" style={styles.link}>Reports</NavLink>
      <NavLink to="/admin/payments" style={styles.link}>Payments</NavLink>
    </div>
  );
};

const styles = {
  sidebar: {
    width: "220px",
    height: "100vh",
    background: "#233F26",
    color: "#fff",
    padding: "20px",
    position: "fixed"
  },
  logo: {
    marginBottom: "30px"
  },
  link: {
    display: "block",
    color: "#fff",
    marginBottom: "15px",
    textDecoration: "none",
    fontSize: "16px"
  }
};

export default AdminSidebar;
