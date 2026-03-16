import { Navigate } from "react-router-dom";

const StaffProtectedRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user || user.role !== "staff") {
    return <Navigate to="/staff" />;
  }

  return children;
};

export default StaffProtectedRoute;