// Footer.js
import React from 'react';
import { Phone, Mail, Instagram, Ghost } from 'lucide-react';
import '../styles/Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3 className="footer-title">SaabWorks™</h3>
          <p className="footer-text">
            Professionaalne Saabi remondi- ja hooldustöökoda.
            Usaldusväärne partner teie autole.
          </p>
        </div>

        <div className="footer-section">
          <h3 className="footer-title">Kontakt</h3>
          <div className="footer-contact">
            <div className="footer-contact-item">
              <Phone className="footer-icon" />
              <span>+372 5555 5555</span>
            </div>
            <div className="footer-contact-item">
              <Mail className="footer-icon" />
              <span>info@saabworks.ee</span>
            </div>
          </div>
        </div>

        <div className="footer-section">
          <h3 className="footer-title">Jälgi meid</h3>
          <div className="footer-social">
            <a href="https://instagram.com/saabworks" target="_blank" rel="noopener noreferrer" className="footer-social-link">
              <Instagram className="footer-icon"/>
              <span>Instagram: @SaabWorks</span>
            </a>
            <a href="https://snapchat.com/add/saabworks" target="_blank" rel="noopener noreferrer" className="footer-social-link">
              <Ghost className="footer-icon"/>
              <span>Snapchat: @SaabWorks</span>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-divider"></div>

      <div className="footer-bottom">
        <p>© 2025 SaabWorks. Kõik õigused kaitstud.</p>
      </div>
    </footer>
  );
}