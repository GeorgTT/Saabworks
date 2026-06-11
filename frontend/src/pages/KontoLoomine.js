import React, { useState } from "react";
import "../styles/KontoLoomine.css";
import { useBooking } from "../context/BookingContext";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword, updateProfile, getIdToken } from "firebase/auth";
import { apiPost } from "../utils/api";
import { doc, setDoc } from "firebase/firestore";
import { mapFirebaseAuthError } from "../utils/firebaseErrors";

function KontoLoomine() {
    const { setIsLoggedIn } = useBooking();
    const navigate = useNavigate();

    // Input states
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    // Signup logic
    const handleSignup = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");
        setIsError(false);

        try {
            // 1. Create user in Firebase
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // 2. Save user info in Firestore
            await setDoc(doc(db, "users", user.uid), {
                firstName,
                lastName,
                email,
                phone,
                createdAt: new Date()
            });

            // 3. Update Firebase profile
            await updateProfile(user, {
                displayName: `${firstName} ${lastName}`,
            });

            // 4. Verify token
            const token = await getIdToken(user);
            await apiPost("/verify", { token });

            // 5. Login and redirect
            setIsLoggedIn(true);
            setMessage(`✅ Konto loodud: ${user.displayName}`);
            setIsError(false);
            navigate("/");

        } catch (err) {
            console.error(err);
            setIsError(true);
            setMessage("❌ Viga: " + mapFirebaseAuthError(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="main-wrapper">
            <div className="register-container">
                <h2>Loo konto</h2>
                <form onSubmit={handleSignup}>
                    <input
                        type="text"
                        placeholder="Eesnimi"
                        className="register-input"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                    />
                    <input
                        type="text"
                        placeholder="Perenimi"
                        className="register-input"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                    />
                    <input
                        type="email"
                        placeholder="Email"
                        className="register-input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="tel"
                        placeholder="Telefoninumber"
                        className="register-input"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Parool"
                        className="register-input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit" className="register-btn" disabled={loading}>
                        {loading ? "Registreerimine..." : "Registreeru"}
                    </button>
                </form>
                {message && <p className={`form-message ${isError ? "error" : ""}`}>{message}</p>}
            </div>
        </main>
    );
}

export default KontoLoomine;
