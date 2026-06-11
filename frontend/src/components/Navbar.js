import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import "../styles/App.css";
import { useBooking } from "../context/BookingContext";
import MobileMenu from "./MobileMenu";
import { Menu, Sun, Moon } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

function Navbar({ isAdmin = false }) {
    const navigate = useNavigate();
  const { isLoggedIn, setIsLoggedIn } = useBooking();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const handlePrimaryClick = () => {navigate("/");
  }
  const onLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout failed", err);
    } finally {
      setIsLoggedIn(false);
      setMenuOpen(false);
    }
  };

  // Shared links JSX so desktop and mobile use the exact same link list
  const linksJSX = (
    <>
      <NavLink to="/" className="nav-link" onClick={() => setMenuOpen(false)}>
        Avaleht
      </NavLink>
      <NavLink to="/teenused" className="nav-link" onClick={() => setMenuOpen(false)}>
        Teenused
      </NavLink>
      <NavLink to="/meist" className="nav-link" onClick={() => setMenuOpen(false)}>
        Meist
      </NavLink>
      <NavLink to="/kontakt" className="nav-link" onClick={() => setMenuOpen(false)}>
        Kontakt
      </NavLink>
      {isLoggedIn ? (
        <>
          <NavLink to="/broneeri" className="nav-link special" onClick={() => setMenuOpen(false)}>
            Broneeri aeg
          </NavLink>
          <NavLink to="/minu-broneeringud" className="nav-link special" onClick={() => setMenuOpen(false)}>
            Minu broneeringud
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className="nav-link special" onClick={() => setMenuOpen(false)}>
              Admin
            </NavLink>
          )}
          <NavLink to="/" onClick={onLogout} className="nav-link special">Logi välja</NavLink>
        </>
      ) : (
        <>
          <NavLink to="/logi-sisse" className="nav-link special" onClick={() => setMenuOpen(false)}>
            Logi sisse
          </NavLink>
          <NavLink to="/loo-konto" className="nav-link special" onClick={() => setMenuOpen(false)}>
            Loo konto
          </NavLink>
        </>
      )}
    </>
  );

  return (
    <>
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="logo"onClick={handlePrimaryClick}>SaabWorks</div>
        <div className="nav-links">
          {linksJSX}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Lülita heledale režiimile" : "Lülita tumedale režiimile"}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {/* small menu button for mobile only (styles control visibility) */}
          <button className="menu-button" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(v => !v)}>
            <Menu size={18} />
          </button>
        </div>
      </div>
    </nav>

    {/* mount MobileMenu outside of the nav so desktop HTML stays identical */}
  <MobileMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} onLogout={onLogout} isLoggedIn={isLoggedIn} links={linksJSX} />
    </>
  );
}

export default Navbar;
