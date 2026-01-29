import { NavLink } from "react-router-dom";

const AdminSidebar = () => {
  return (
    <div style={styles.sidebar}>
      <h2 style={styles.logo}>Admin Panel</h2>

      <NavLink to="/admin" style={styles.link}>Dashboard</NavLink>
      <NavLink to="/admin/users" style={styles.link}>Users</NavLink>
      <NavLink to="/admin/staff" style={styles.link}>Staff</NavLink>
      <NavLink to="/admin/settings" style={styles.link}>Settings</NavLink>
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
