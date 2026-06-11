import React, { useState } from "react";
import "../styles/LogiSisse.css";
import { useBooking } from "../context/BookingContext";
import { useNavigate, NavLink } from "react-router-dom";
import { auth } from "../firebase";
import { apiPost } from "../utils/api";
import { mapFirebaseAuthError } from "../utils/firebaseErrors";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from "firebase/auth";

function LogiSisse() {
  const navigate = useNavigate();
  const { setIsLoggedIn } = useBooking();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setIsError(false);
    try {
      sessionStorage.setItem("manualLogin", "1");
      try {
        await setPersistence(auth, keepLoggedIn ? browserLocalPersistence : browserSessionPersistence);
      } catch (pErr) {
        console.warn("Persistence could not be set, falling back to session", pErr);
      }
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const token = await user.getIdToken();
      let verifyRes;
      try {
        verifyRes = await apiPost("/verify", { token });
        if (verifyRes?.success === false) {
          throw new Error(verifyRes.error || "Tokeni kontroll ebaõnnestus");
        }
      } catch (verifyErr) {
        console.error("Verify request failed:", verifyErr);
        throw new Error("Serveriga ei õnnestu ühendust saada. Proovi mõne aja pärast uuesti.");
      }
      setIsLoggedIn(true);
      setIsError(false);
      setMessage(`Tere tulemast tagasi, ${user.displayName || user.email}!`);
      navigate("/");
      sessionStorage.removeItem("manualLogin");
    } catch (err) {
      console.error("Login error:", err);
      setIsError(true);
      const friendly = mapFirebaseAuthError(err);
      const fallback = err?.message || friendly;
      setMessage(friendly === 'Tekkis ootamatu viga. Palun proovi uuesti.' ? fallback : friendly);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email) {
      setIsError(true);
      setMessage("Palun sisesta oma e-posti aadress, et parool taastada.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setIsError(false);
      setMessage("Parooli lähtestamise link saadeti sinu e-postile.");
    } catch (err) {
      console.error("Password reset error:", err);
      setIsError(true);
      setMessage(mapFirebaseAuthError(err));
    }
  };

  return (
    <main className="main-wrapper">
      <div className="login-container">
        <h2>Logi sisse</h2>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            className="login-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Parool"
            className="login-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <label className="remember-row">
            <input
              type="checkbox"
              checked={keepLoggedIn}
              onChange={(e) => setKeepLoggedIn(e.target.checked)}
            />
            <span>Jäta mind meelde</span>
          </label>
          <label className="remember-row">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            <span>Näita parooli</span>
          </label>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Sisenen..." : "Sisene"}
          </button>
          <button type="button" className="forgot-password-btn" onClick={handlePasswordReset}>
            Unustasid parooli?
          </button>
        </form>

        <NavLink to="/loo-konto" className="login-btn secondary">
          Loo konto
        </NavLink>

        {message && <p className={`form-message ${isError ? 'error' : ''}`}>{message}</p>}
      </div>
    </main>
  );
}

export default LogiSisse;
