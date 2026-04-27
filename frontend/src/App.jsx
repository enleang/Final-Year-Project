import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";

import Home from "./pages/Home";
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
          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/itinerary" element={<Itinerary />} />

          <Route path="/trips" element={<Trips />} />
          <Route path="/trips/:tripId" element={<TripDetail />} />

          <Route path="/places/:id" element={<PlaceDetail />} />
          <Route path="/states/:state" element={<StateDetail />} />

          <Route path="/admin/places" element={<AdminPlaces />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;