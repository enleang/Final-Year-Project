import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const isGuest = localStorage.getItem("guest") === "true";
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("guest");
    navigate("/login");
  };

  return (
    <nav className="bg-teal-700 text-white shadow">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold">
          Malaysia Tourism
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium">
          <Link to="/" className="hover:text-teal-200">
            Home
          </Link>

          <Link to="/itinerary" className="hover:text-teal-200">
            My Itinerary
          </Link>

          <Link to="/trips" className="hover:text-teal-200">
            My Trips
          </Link>

          {user?.role === "admin" && (
            <Link to="/admin/places" className="hover:text-teal-200">
              Admin
            </Link>
          )}

          {isGuest && (
            <span className="rounded-full bg-amber-200 px-3 py-1 text-amber-900">
              Guest Mode
            </span>
          )}

          {token && user && (
            <span className="text-teal-100">
              Hi, {user.name || user.email}
            </span>
          )}

          {token || isGuest ? (
            <button
              onClick={handleLogout}
              className="rounded-lg bg-white px-4 py-2 text-teal-700 font-semibold hover:bg-teal-100"
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="hover:text-teal-200">
                Login
              </Link>

              <Link to="/register" className="hover:text-teal-200">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;