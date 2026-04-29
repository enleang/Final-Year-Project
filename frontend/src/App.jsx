import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";

import Explore from "./pages/Explore";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Itinerary from "./pages/Itinerary";
import PlaceDetail from "./pages/PlaceDetail";
import StateDetail from "./pages/StateDetail";
import AdminPlaces from "./pages/AdminPlaces";
import Trips from "./pages/Trips";
import TripDetail from "./pages/TripDetail";

function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Routes>
          {/* Home page */}
          <Route path="/" element={<Explore />} />

          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Old itinerary page */}
          <Route path="/itinerary" element={<Itinerary />} />

          {/* New trips system */}
          <Route path="/trips" element={<Trips />} />
          <Route path="/trips/:tripId" element={<TripDetail />} />

          {/* Places */}
          <Route path="/places/:id" element={<PlaceDetail />} />

          {/* State detail routes */}
          <Route path="/states/:state" element={<StateDetail />} />
          <Route path="/explore/:state" element={<StateDetail />} />

          {/* Admin */}
          <Route path="/admin/places" element={<AdminPlaces />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;