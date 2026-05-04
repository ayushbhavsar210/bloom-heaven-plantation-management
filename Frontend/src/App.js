// src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";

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
import PackagePurchase from "./page/PackagePurchase";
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
} from "./user/UserLayout";

function App() {
  const { currentUser } = useAuth();

  const isUserLoggedIn = currentUser?.role === "user";

  return (
    <>
      {/* Show Topbar + Navbar only on public pages */}
      {/* {!isDashboardRoute && <Topbar />}
      {!isDashboardRoute && <Navbar />} */}

      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/explore-more" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <ExploreMore />} />
        <Route path="/about" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <About />} />
        <Route path="/services" element={isUserLoggedIn ? <Navigate to="/user/services" replace /> : <Services />} />
        <Route path="/cart" element={isUserLoggedIn ? <Navigate to="/user/cart" replace /> : <Cart />} />
        <Route path="/packages" element={isUserLoggedIn ? <Navigate to="/user/packages" replace /> : <Packages />} />
        <Route path="/package-purchase" element={isUserLoggedIn ? <Navigate to="/user/package-purchase" replace /> : <PackagePurchase />} />
        <Route path="/project" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <Project />} />
        <Route path="/gallery/rooftop" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <Gallery />} />
        <Route path="/gallery/restaurant" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <RestaurantGallery />} />
        <Route path="/gallery/home" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <HomeGardenGallery />} />
        <Route path="/gallery/industrial" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <IndustrialGardenGallery />} />
        <Route path="/plantation" element={isUserLoggedIn ? <Navigate to="/user/plantation" replace /> : <Plantation />} />
        <Route path="/wishlist" element={isUserLoggedIn ? <Navigate to="/user/wishlist" replace /> : <Wishlist />} />
        <Route path="/testimonials" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <Testimonials />} />
        <Route path="/contact" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <Contact />} />
        <Route path="/login" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <Login />} />
        <Route path="/signup" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <Signup />} />

        {/* PROJECT PAGES */}
        <Route path="/projects/landscaping" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <Landscaping />} />
        <Route path="/projects/vertical-wall" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <VerticalWall />} />
        <Route path="/projects/balcony-makeover" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <BalconyMakeover />} />
        <Route path="/projects/lawn-development" element={isUserLoggedIn ? <Navigate to="/user" replace /> : <LawnDevelopment />} />

        {/* ADMIN ROUTES */}
        
<Route path="/admin/*" element={<Admin />} />

        {/* STAFF ROUTES */}
        {/* STAFF PANEL - base path /staff - protected by Staff component itself */}
        <Route path="/staff/*" element={currentUser?.role === "staff" ? <Staff /> : <Navigate to="/login" replace />} />
      

        {/* USER PANEL ROUTES */}
        <Route path="/user" element={<UserLayout />}>
          {/* /user -> dashboard */}
          <Route index element={<UserDashboard />} /> 
    <Route path="packages" element={<Packages />} /> 
    <Route path="package-purchase" element={<PackagePurchase />} />
    <Route path="plantation" element={<Plantation />} />
    <Route path="services" element={<Services />} />
    <Route path="cart" element={<Cart />} />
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