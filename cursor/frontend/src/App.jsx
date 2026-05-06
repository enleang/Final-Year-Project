import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";

import Explore from "./pages/Explore";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Itinerary from "./pages/Itinerary";
import PlaceDetail from "./pages/PlaceDetail";
import StateDetail from "./pages/StateDetail";
import AdminPlaces from "./pages/admin/AdminPlaces";
import Trips from "./pages/Trips";
import TripDetail from "./pages/TripDetail";
import TripTemplates from "./pages/TripTemplates";
import HotelSearchBooking from "./pages/HotelSearchBooking";
import HotelCheckout from "./pages/HotelCheckout";
import BookingReceipt from "./pages/BookingReceipt";
import BookingHistory from "./pages/BookingHistory";
import ScrollToTop from "./components/ScrollToTop";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminTripTemplates from "./pages/admin/AdminTripTemplates";

function App() {
  const { pathname } = useLocation();
  const hideNavbarRoutes = new Set(["/login", "/register", "/forgot-password"]);
  const hideNavbar = hideNavbarRoutes.has(pathname);

  return (
    <div className="min-h-screen bg-slate-50">
      {!hideNavbar && <Navbar />}
      <ScrollToTop />

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Explore />} />
          <Route path="/explore" element={<Explore />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="/itinerary" element={<Itinerary />} />

          <Route path="/trips" element={<Trips />} />
          <Route path="/trips/:tripId" element={<TripDetail />} />

          <Route path="/trip-templates" element={<TripTemplates />} />

          <Route path="/hotels" element={<HotelSearchBooking />} />
          <Route
            path="/trips/:tripId/bookings/hotels"
            element={<HotelSearchBooking />}
          />

          <Route path="/hotels/checkout" element={<HotelCheckout />} />
          <Route
            path="/trips/:tripId/bookings/hotels/checkout"
            element={<HotelCheckout />}
          />

          <Route path="/bookings" element={<BookingHistory />} />
          <Route path="/bookings/:bookingId" element={<BookingReceipt />} />

          <Route path="/places/:id" element={<PlaceDetail />} />

          <Route path="/states/:state" element={<StateDetail />} />
          <Route path="/explore/:state" element={<StateDetail />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="places" element={<AdminPlaces />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="trip-templates" element={<AdminTripTemplates />} />
          </Route>

          <Route
            path="/trips/:tripId/bookings/:bookingId"
            element={<BookingReceipt />}
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
