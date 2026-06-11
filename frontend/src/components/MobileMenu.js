import React from "react";
import "../styles/App.css";

function MobileMenu({ isOpen, onClose, links }) {
  return (
    <>
      <div className={`mobile-overlay ${isOpen ? "open" : ""}`} onClick={onClose} />

      <aside className={`mobile-menu ${isOpen ? "open" : ""}`} aria-hidden={!isOpen}>
        <div className="mobile-menu-header">
          <div className="logo">Menüü</div>
          <button className="menu-close" aria-label="Close menu" onClick={onClose}>×</button>
        </div>

        <div className="mobile-nav-links">
          {links}
        </div>
      </aside>
    </>
  );
}

export default MobileMenu;
