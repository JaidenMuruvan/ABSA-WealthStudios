import { NavLink } from "react-router-dom";
import absa from "../assets/absa.svg";
import "../styles/Navbar.css";

function Navbar() {
  return (
    <header className="navbar">
      {/* LOGO LOCKUP */}
      <NavLink to="/dashboard" className="logo-lockup">
        <img src={absa} alt="ABSA" className="logo-mark" />
        <div className="logo-text">
          <span className="logo-brand">ABSA NextGen</span>
          <span className="logo-sub">Wealth Studio</span>
        </div>
      </NavLink>

      {/* NAV LINKS */}
      <nav className="nav-links">
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
        >
          Money Snapshot
        </NavLink>
        <NavLink
          to="/tracks"
          className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
        >
          Tracks
        </NavLink>
        <NavLink
          to="/simulation"
          className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
        >
          Studio
        </NavLink>
      </nav>

      {/* RIGHT */}
      <div className="nav-right">
        <span className="nav-edition-badge">First Five Years</span>
      </div>
    </header>
  );
}

export default Navbar;
