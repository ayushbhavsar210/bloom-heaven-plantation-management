// src/App.js
import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";

/* Public */
// import Topbar from "./components/Topbar";
// import Navbar from "./components/Navbar";
// import Footer from "./components/Footer";
import Testimonials from "./components/Testimonials";
import Home from "./page/Home";
import ExploreMore from "./page/ExploreMore";
import About from "./page/About";
import Services from "./page/Services";
import Cart from "./page/Cart";
import Packages from "./page/Packages";
import Plantation from "./page/Plantation";
import Project from "./page/Project";
import Gallery from "./page/Gallery";
import RestaurantGallery from "./page/RestaurantGallery";
import HomeGardenGallery from "./page/HomeGardenGallery";
import IndustrialGardenGallery from "./page/IndustrialGardenGallery";
import Wishlist from "./page/Wishlist";
import Contact from "./page/Contact";
import Login from "./page/Login";
import Signup from "./page/Signup";

import Landscaping from "./page/projects/Landscaping";
import VerticalWall from "./page/projects/VerticalWall";
import BalconyMakeover from "./page/projects/BalconyMakeover";
import LawnDevelopment from "./page/projects/LawnDevelopment";

/* Admin */
import Admin from "./admin/Admin";  

/* Staff */
import Staff from "./staff/Staff";
 

/* User – from styles/UserLayout.jsx (your combined user panel file) */
import UserLayout, {
  UserDashboard,
  MyBookings,
  // Notifications as UserNotifications,
  PaymentHistory,
  // AccountSettings,
  UserProfile,
  ServiceRequest,
  Support,
  // LoyaltyPoints,
  MaintenanceCalendar,
} from "./user/UserLayout";

/* Auth / ProtectedRoute – adjust if your file name differs */
import ProtectedRoute from "./routes/StaffProtectedRoute";

function App() {
  const location = useLocation();

  // Hide site header/footer on dashboard-style routes
  const isDashboardRoute =
    location.pathname.startsWith("/user") ||
    location.pathname.startsWith("/staff") ||
    location.pathname.startsWith("/admin");

  return (
    <>
      {/* Show Topbar + Navbar only on public pages */}
      {/* {!isDashboardRoute && <Topbar />}
      {!isDashboardRoute && <Navbar />} */}

      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/explore-more" element={<ExploreMore />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/project" element={<Project />} />
        <Route path="/gallery/rooftop" element={<Gallery />} />
        <Route path="/gallery/restaurant" element={<RestaurantGallery />} />
        <Route path="/gallery/home" element={<HomeGardenGallery />} />
        <Route path="/gallery/industrial" element={<IndustrialGardenGallery />} />
        <Route path="/plantation" element={<Plantation />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/testimonials" element={<Testimonials />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* PROJECT PAGES */}
        <Route path="/projects/landscaping" element={<Landscaping />} />
        <Route path="/projects/vertical-wall" element={<VerticalWall />} />
        <Route path="/projects/balcony-makeover" element={<BalconyMakeover />} />
        <Route path="/projects/lawn-development" element={<LawnDevelopment />} />

        {/* ADMIN ROUTES */}
        
<Route path="/admin/*" element={<Admin />} />

        {/* STAFF ROUTES */}
        {/* STAFF PANEL - base path /staffDashboard */}

        <Route path="/staff/*" element={<Staff />} />
      

        {/* USER PANEL ROUTES */}
        <Route path="/user" element={<UserLayout />}>
          {/* /user -> dashboard */}
          <Route index element={<UserDashboard />} /> 
    <Route path="packages" element={<Packages />} /> 
    <Route path="plantation" element={<Plantation />} />
    <Route path="services" element={<Services />} />
    <Route path="wishlist" element={<Wishlist />} />

          {/* other user routes */}
          <Route path="bookings" element={<MyBookings />} />
          {/* <Route path="notifications" element={<UserNotifications />} /> */}
          <Route path="payments" element={<PaymentHistory />} />
          <Route path="packages" element={<Packages />} />
        <Route path="plantation" element={<Plantation />} />
        <Route path="services" element={<Services />} />
          {/* <Route path="settings" element={<AccountSettings />} /> */}
          <Route path="profile" element={<UserProfile />} />
          <Route path="service-request" element={<ServiceRequest />} />
          <Route path="support" element={<Support />} />
          {/* <Route path="loyalty" element={<LoyaltyPoints />} /> */}
          <Route path="maintenance" element={<MaintenanceCalendar />} />
        </Route>

        {/* 404 FALLBACK
        <Route path="*" element={<h2>404 - Page not found</h2>} /> */}
      </Routes>

      {/* Hide footer on dashboard routes as well; remove !isDashboardRoute
          if you actually want the footer visible on /user */}
      {/* {!isDashboardRoute && <Footer />} */}
    </>
  );
}

export default App;