import { Outlet, NavLink } from "react-router-dom";

const StaffLayout = () => {
  return (
    <div style={{ display: "flex" }}>
      <div style={styles.sidebar}>
        <h2>Staff Panel</h2>
        <NavLink to="/staff" style={styles.link}>Dashboard</NavLink>
        <NavLink to="/staff/tasks" style={styles.link}>My Tasks</NavLink>
      </div>

      <div style={{ marginLeft: "200px", padding: "20px", width: "100%" }}>
        <Outlet />
      </div>
    </div>
  );
};

const styles = {
  sidebar: {
    width: "200px",
    height: "100vh",
    background: "#355E3B",
    color: "#fff",
    padding: "20px",
    position: "fixed"
  },
  link: {
    display: "block",
    color: "#fff",
    marginBottom: "15px",
    textDecoration: "none"
  }
};

export default StaffLayout;
