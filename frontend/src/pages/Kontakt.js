import React, { useState } from "react";
import { Phone, Mail, MapPin, Clock, CheckCircle } from 'lucide-react';
import { db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import "../styles/Kontakt.css";

function Kontakt() {
    const [showPopup, setShowPopup] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // Save to Firestore
            await addDoc(collection(db, "contactMessages"), {
                ...formData,
                createdAt: serverTimestamp(),
            });

            // Clear form + show success message
            setFormData({ name: "", email: "", subject: "", message: "" });
            setShowPopup(true);
            setTimeout(() => setShowPopup(false), 3000);
        } catch (err) {
            console.error("Error saving message:", err);
            alert("Viga sõnumi saatmisel, proovige uuesti!");
        }
    };

    return (
        <main className="main-wrapper">
            {showPopup && (
                <div className="success-popup">
                    <CheckCircle size={20} color="#4CAF50" />
                    <span>Sõnum on edukalt saadetud!</span>
                </div>
            )}

            <div className="kontakt-container">
                <h2>Kontakt</h2>
                <div className="contact-details">
                    <div className="contact-card">
                        <Phone size={24} color="#f27c00" />
                        <h4>Telefon</h4>
                        <p>+372 56569696</p>
                    </div>
                    <div className="contact-card">
                        <Mail size={24} color="#f27c00" />
                        <h4>Email</h4>
                        <p>info@saabworks.ee</p>
                        <p>Vastame 24h jooksul</p>
                    </div>
                    <div className="contact-card">
                        <MapPin size={24} color="#f27c00" />
                        <h4>Aadress</h4>
                        <p>Mustamäe tee 167</p>
                        <p>Kivi-Nigula, 96767</p>
                        <p>Eesti</p>
                    </div>
                    <div className="contact-card">
                        <Clock size={24} color="#f27c00" />
                        <h4>Lahtiolekuajad</h4>
                        <p>E-R 09:00-18:00</p>
                        <p>L-P suletud</p>
                    </div>
                </div>

                <div className="message-section">
                    <h2>Saada meile sõnum</h2>
                    <form className="contact-form" onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="name">Nimi *</label>
                                <input
                                    type="text"
                                    id="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Teie nimi"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="email">E-post *</label>
                                <input
                                    type="email"
                                    id="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="teie@gmail.com"
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="subject">Teema *</label>
                            <input
                                type="text"
                                id="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                placeholder="Küsimuse teema"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="message">Sõnum *</label>
                            <textarea
                                id="message"
                                value={formData.message}
                                onChange={handleChange}
                                placeholder="Kirjutage oma sõnum siia..."
                                required
                            ></textarea>
                        </div>
                        <button type="submit" className="submit-button">Saada sõnum</button>
                    </form>
                </div>
            </div>
        </main>
    );
}

export default Kontakt;
