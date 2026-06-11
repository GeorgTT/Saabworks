import React from "react";
import { Flame, Wrench, Zap } from 'lucide-react';
import "../styles/Avaleht.css";
import logo from "../assets/logo_without_text.png";
import { useNavigate } from "react-router-dom";
import { useBooking } from "../context/BookingContext";

function Avaleht() {
  const navigate = useNavigate();
  const { isLoggedIn } = useBooking();

  const handlePrimaryClick = () => {
    if (isLoggedIn) navigate("/broneeri");
    else navigate("/logi-sisse");
  };
  const goToSection1 = () => {
      navigate("/teenused", { state: { scrollTo: "olivahetus" } });
  };
  const goToSection2 = () => {
      navigate("/teenused", { state: { scrollTo: "remonditood" } });
  };
  const goToSection3 = () => {
      navigate("/teenused", { state: { scrollTo: "diagnostika" } });
  };
  return (
    <main className="scrollable">
      <section className="hero">
        <div className="hero-content">
          <img src={logo} alt="SaabWorks Logo" className="hero-logo left" />
          <div className="hero-text">
            <h1>Remonditöökoja aja broneerimine</h1>
            <p>Aja broneerimiseks logi sisse või loo konto</p>
            <button className="btn-primary" onClick={handlePrimaryClick}>Broneeri aeg</button>
          </div>
          <img src={logo} alt="SaabWorks Logo" className="hero-logo right" />
        </div>
      </section>

      <section className="services-section">
        <h2>Meie teenused</h2>
        <p>Pakume laia valikut autoremondi teenuseid professionaalse meeskonnaga</p>

        <div className="services-grid">
          <div className="service-card" onClick={goToSection1}>
            <Flame size={48} color="#f27c00" />
            <h3>Õlivahetus</h3>
            <p>Kvaliteetne mootoriõli vahetus koos filtriga</p>
          </div>

          <div className="service-card" onClick={goToSection2}>
            <Wrench size={48} color="#f27c00" />
            <h3>Remonditööd</h3>
            <p>Remont vastavalt auto vajadustele ja turvalisusele</p>
          </div>

          <div className="service-card" onClick={goToSection3}>
            <Zap size={48} color="#f27c00" />
            <h3>Diagnostika</h3>
            <p>Täpne arvutidiagnostika ja probleemide tuvastamine</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Avaleht;

