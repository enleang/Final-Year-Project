import { NavLink, Link, useNavigate } from "react-router-dom";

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

  const navLinkClass = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-bold transition ${
      isActive
        ? "bg-white text-teal-700 shadow-sm"
        : "text-teal-50 hover:bg-white/15 hover:text-white"
    }`;

  return (
    <nav className="sticky top-0 z-[9000] border-b border-white/10 bg-teal-700/95 text-white shadow-md backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-xl shadow-sm">
            🧭
          </div>

          <div>
            <p className="text-lg font-black leading-none">
              Malaysia Tourism
            </p>
            <p className="mt-1 text-xs font-semibold text-teal-100">
              Trip planner & booking simulation
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <NavLink to="/" className={navLinkClass}>
            Explore
          </NavLink>

          <NavLink to="/trips" className={navLinkClass}>
            My Trips
          </NavLink>

          {user?.role === "admin" && (
            <NavLink to="/admin/places" className={navLinkClass}>
              Admin
            </NavLink>
          )}

          {isGuest && (
            <span className="ml-2 rounded-full bg-amber-200 px-3 py-1 text-xs font-black text-amber-900">
              Guest Mode
            </span>
          )}

          {token && user && (
            <span className="ml-2 hidden max-w-[180px] truncate text-sm font-semibold text-teal-100 lg:inline">
              Hi, {user.name || user.email}
            </span>
          )}

          {token || isGuest ? (
            <button
              type="button"
              onClick={handleLogout}
              className="ml-2 rounded-full bg-white px-4 py-2 text-sm font-black text-teal-700 shadow-sm transition hover:bg-teal-50"
            >
              Logout
            </button>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Login
              </NavLink>

                    {/*<Link to="/itinerary" className="hover:text-teal-200">
                          My Itinerary
                        </Link>*/}

              <Link
                to="/register"
                className="rounded-full bg-white px-4 py-2 text-sm font-black text-teal-700 shadow-sm transition hover:bg-teal-50"
              >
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