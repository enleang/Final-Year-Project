import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Compass,
  Hotel,
  LayoutTemplate,
  LogOut,
  MapPinned,
  Menu,
  Receipt,
  Shield,
  User,
  X,
} from "lucide-react";

const linkBase =
  "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition";

function Navbar() {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const token = localStorage.getItem("token");
  const isGuest = localStorage.getItem("guest") === "true";
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "admin";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("guest");
    setMobileOpen(false);
    navigate("/login");
  };

  const navClass = ({ isActive }) =>
    `${linkBase} ${
      isActive
        ? "bg-white text-teal-800 shadow-sm"
        : "text-teal-50 hover:bg-white/10 hover:text-white"
    }`;

  const mainLinks = [
    { to: "/", label: "Explore", icon: Compass },
    { to: "/trip-templates", label: "Trip Templates", icon: LayoutTemplate },
    { to: "/trips", label: "My Trips", icon: MapPinned },
    { to: "/hotels", label: "Hotels", icon: Hotel },
  ];

  const userLinks = token
    ? [{ to: "/bookings", label: "Payments / History", icon: Receipt }]
    : [];

  const adminLink = isAdmin
    ? [{ to: "/admin", label: "Admin", icon: Shield }]
    : [];

  const closeMobile = () => setMobileOpen(false);

  return (
    <nav className="sticky top-0 z-[9000] border-b border-teal-800/20 bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-800 text-white shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-3"
          onClick={closeMobile}
        >
          <div className="min-w-0">
            <p className="truncate text-xl font-semibold leading-tight tracking-wide [font-family:'Playfair_Display',serif]">
                JomTrip
            </p>
            <p className="truncate text-[11px] font-semibold text-teal-100/90">
              Routes · hotels · sandbox bookings
            </p>
          </div>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {mainLinks.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className={navClass}>
              {Icon && <Icon size={16} strokeWidth={2.25} />}
              {label}
            </NavLink>
          ))}
          {userLinks.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={navClass}>
              <Icon size={16} strokeWidth={2.25} />
              {label}
            </NavLink>
          ))}
          {adminLink.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={navClass}>
              <Icon size={16} strokeWidth={2.25} />
              {label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          {isGuest && (
            <span className="rounded-full bg-amber-300/95 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-amber-950">
              Guest
            </span>
          )}
          {token && user && (
            <span className="max-w-[140px] truncate text-xs font-semibold text-teal-100 xl:max-w-[200px]">
              {user.name || user.email}
            </span>
          )}
          {token || isGuest ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-black text-teal-800 shadow-sm transition hover:bg-teal-50"
            >
              <LogOut size={16} />
              Logout
            </button>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>
                <User size={16} />
                Login
              </NavLink>
              <Link
                to="/register"
                className="rounded-xl bg-white px-4 py-2 text-sm font-black text-teal-800 shadow-sm transition hover:bg-teal-50"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex rounded-xl bg-white/10 p-2.5 text-white lg:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-teal-900/95 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {mainLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={navClass}
                onClick={closeMobile}
              >
                {Icon && <Icon size={18} />}
                {label}
              </NavLink>
            ))}
            {userLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={navClass}
                onClick={closeMobile}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
            {adminLink.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={navClass}
                onClick={closeMobile}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
            {token || isGuest ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-black text-teal-800"
              >
                <LogOut size={18} />
                Logout
              </button>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={`${navClass} justify-center bg-white/10`}
                  onClick={closeMobile}
                >
                  Login
                </NavLink>
                <Link
                  to="/register"
                  className="rounded-xl bg-white py-3 text-center text-sm font-black text-teal-800"
                  onClick={closeMobile}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
