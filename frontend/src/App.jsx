import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";

import Explore from "./pages/Explore";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Itinerary from "./pages/Itinerary";
import PlaceDetail from "./pages/PlaceDetail";
import StateDetail from "./pages/StateDetail";
import AdminPlaces from "./pages/admin/AdminPlaces";
import Trips from "./pages/Trips";
import TripDetail from "./pages/TripDetail";
import HotelSearchBooking from "./pages/HotelSearchBooking";
// import ThemeParkSearchBooking from "./pages/ThemeParkSearchBooking";
import HotelCheckout from "./pages/HotelCheckout";
import BookingReceipt from "./pages/BookingReceipt";
import ScrollToTop from "./components/ScrollToTop";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminBookings from "./pages/admin/AdminBookings";

function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <ScrollToTop />

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Routes>
          {/* Home / Explore */}
          <Route path="/" element={<Explore />} />

          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Old itinerary page */}
          <Route path="/itinerary" element={<Itinerary />} />

          {/* Trips */}
          <Route path="/trips" element={<Trips />} />
          <Route path="/trips/:tripId" element={<TripDetail />} />

          {/* Sandbox hotel booking */}
          <Route
            path="/trips/:tripId/bookings/hotels"
            element={<HotelSearchBooking />}
          />

          {/* Theme park booking - add this later after file is created */}
          {/*
          <Route
            path="/trips/:tripId/bookings/theme-parks"
            element={<ThemeParkSearchBooking />}
          />
          */}

          {/* Places */}
          <Route path="/places/:id" element={<PlaceDetail />} />

          {/* State detail */}
          <Route path="/states/:state" element={<StateDetail />} />
          <Route path="/explore/:state" element={<StateDetail />} />

          {/* Admin */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="places" element={<AdminPlaces />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="bookings" element={<AdminBookings />} />
          </Route>
          <Route
            path="/trips/:tripId/bookings/hotels/checkout"
            element={<HotelCheckout />}
          />

          <Route path="/trips/:tripId/bookings/:bookingId" element={<BookingReceipt />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;