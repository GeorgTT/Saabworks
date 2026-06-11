import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Avaleht from "./pages/Avaleht";
import Teenused from "./pages/Teenused";
import Meist from "./pages/Meist";
import Kontakt from "./pages/Kontakt";
import LogiSisse from "./pages/LogiSisse";
import KontoLoomine from "./pages/KontoLoomine";
import BroneeriAeg from "./pages/BroneeriAeg";
import ProtectedRoute from "./components/ProtectedRoute";
import MinuBroneeringud from './pages/MinuBroneeringud';
import AdminPaneel from "./pages/AdminPaneel"
import NoAccess from "./components/NoAccess";
import "./styles/App.css";
import { auth, db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useBooking } from "./context/BookingContext";

function App() {
    const { setIsLoggedIn, setAuthChecked } = useBooking();
    const [admin, setAdmin] = useState(false);
    const [autoNotice, setAutoNotice] = useState(false);
    const [autoNoticeShow, setAutoNoticeShow] = useState(false);

    useEffect(() => {
        const unsub = auth.onAuthStateChanged(async (user) => {
            if (!user) {
                setIsLoggedIn(false);
                setAdmin(false);
                setAuthChecked(true);
                setAutoNotice(false);
                sessionStorage.removeItem("manualLogin");
                return;
            }

            const userRef = doc(db, "users", user.uid);
            try {
                const snap = await getDoc(userRef);

                if (snap.exists() && snap.data().admin === true) {
                    setAdmin(true);
                } else {
                    setAdmin(false);
                }
            } catch (err) {
                console.error("Failed to load user profile", err);
                setAdmin(false);
            } finally {
                setIsLoggedIn(true);
                setAuthChecked(true);
                const manual = sessionStorage.getItem("manualLogin") === "1";
                if (manual) {
                    setAutoNotice(false);
                    setAutoNoticeShow(false);
                } else {
                    setAutoNotice(true);
                    setAutoNoticeShow(true);
                    setTimeout(() => setAutoNoticeShow(false), 2200);
                }
            }

        });

        return () => unsub();
    }, [setIsLoggedIn, setAuthChecked]);


  return (
    <Router>
      <div className="layout">
        <Navbar isAdmin={admin} />

        {autoNotice && (
          <div className={`auto-login-banner ${autoNoticeShow ? "show" : "hide"}`}>
            <span>Olite automaatselt sisse logitud.</span>
          </div>
        )}

        <div className="content">
          <Routes>
            <Route path="/" element={<Avaleht />} />
            <Route path="/teenused" element={<Teenused />} />
            <Route path="/meist" element={<Meist />} />
            <Route path="/kontakt" element={<Kontakt />} />
            <Route path="/logi-sisse" element={<LogiSisse />} />
            <Route path="/loo-konto" element={<KontoLoomine />} />
              <Route
                  path="/broneeri"
                  element={
                      <ProtectedRoute>
                          <BroneeriAeg />
                      </ProtectedRoute>
                  }
              />
              <Route
                  path="/minu-broneeringud"
                  element={
                      <ProtectedRoute>
                          <MinuBroneeringud />
                      </ProtectedRoute>
                  }
              />
              <Route
                  path="/admin"
                  element={admin ? <AdminPaneel /> : <NoAccess />}
              />

          </Routes>
        </div>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
