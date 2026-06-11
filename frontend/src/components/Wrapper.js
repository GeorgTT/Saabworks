import React from "react";
import "../styles/Wrapper.css";

/**
 * Layout wrapper.
 * - scrollable = true → page can scroll (Avaleht)
 * - scrollable = false → fixed viewport height (other pages)
 */
function Wrapper({ children, scrollable = false }) {
  return (
    <div className={`page-wrapper ${scrollable ? "scrollable" : ""}`}>
      {children}
    </div>
  );
}

export default Wrapper;
