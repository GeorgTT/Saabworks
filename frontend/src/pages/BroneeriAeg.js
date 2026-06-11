import React, { useMemo, useState, useEffect } from "react";
import "../styles/BroneeriAeg.css";
import { db, auth } from "../firebase";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { apiPost, apiGet } from "../utils/api";

function pad(n) {
    return String(n).padStart(2, "0");
}

function formatDate(dateStr) {
    const [year, month, day] = dateStr.split("-");
    return `${day}.${month}.${year}`;
}

function formatDateDDMMYYYY(d) {
    return `${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}`;
}

function dateToISO(ddmmyyyy) {
    // Convert DD.MM.YYYY to YYYY-MM-DD
    const [day, month, year] = ddmmyyyy.split(".");
    return `${year}-${month}-${day}`;
}

const SAAB_GENERATIONS = [
    { id: "900-classic", title: "Saab 900 I (1978-1993)", models: ["900", "900 Turbo", "900 Cabriolet", "900 3-ukseline", "900 5-ukseline", "900 Sedan"] },
    { id: "900-ng", title: "Saab 900 II (1994-1998)", models: ["900 S", "900 SE", "900 Cabriolet (NG)"] },
    { id: "93-gen1", title: "Saab 9-3 I (1998-2002)", models: ["9-3 3d", "9-3 5d", "9-3 Cabriolet", "9-3 Viggen"] },
    { id: "93-gen2", title: "Saab 9-3 II (2003-2014)", models: ["9-3 SportSedan", "9-3 SportCombi", "9-3 Cabriolet (II)", "9-3 X", "9-3 Turbo X"] },
    { id: "95-gen1", title: "Saab 9-5 I (1997-2009)", models: ["9-5 Sedan", "9-5 Estate/Combi", "9-5 Aero"] },
    { id: "95-gen2", title: "Saab 9-5 II (2010-2012)", models: ["9-5 NG", "9-5 NG Aero"] },
    { id: "9000", title: "Saab 9000 (1985-1998)", models: ["9000 CC", "9000 CD", "9000 CS", "9000 CSE", "9000 Aero"] },
    { id: "92x", title: "Saab 9-2X (2004-2006)", models: ["9-2X Linear", "9-2X Aero"] },
    { id: "94x", title: "Saab 9-4X (2011)", models: ["9-4X", "9-4X Aero"] },
    { id: "97x", title: "Saab 9-7X (2005-2009)", models: ["9-7X Linear", "9-7X Arc", "9-7X Aero"] },
    { id: "classics", title: "Klassikalised mudelid", models: ["99", "96", "95", "90", "Sonett", "Monte Carlo"] }
];

export default function BroneeriAeg() {
    const todayStr = useMemo(() => {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = pad(d.getMonth() + 1);
        const dd = pad(d.getDate());
        return `${yyyy}-${mm}-${dd}`;
    }, []);

    const allTimes = useMemo(() => {
        const slots = [];
        for (let h = 9; h <= 17; h++) slots.push(`${pad(h)}:00`);
        return slots;
    }, []);

    const [date, setDate] = useState(todayStr);
    const [time, setTime] = useState("");
    const [generation, setGeneration] = useState(SAAB_GENERATIONS[0].id);
    const [model, setModel] = useState("");
    const [otherModel, setOtherModel] = useState("");
    const [carNumber, setCarNumber] = useState("");
    const [success, setSuccess] = useState("");
    const [bookedTimes, setBookedTimes] = useState([]);
    const [blockedTimes, setBlockedTimes] = useState([]);
    const [notes, setNotes] = useState("");
    const [service, setService] = useState("");
    const [userData, setUserData] = useState(null);
    const [calendarMonth, setCalendarMonth] = useState(() => {
        const d = new Date();
        d.setDate(1);
        return d;
    });
    const navigate = useNavigate();

    // Fetch user's name + phone from Firestore
    useEffect(() => {
        const fetchUserData = async () => {
            const user = auth.currentUser;
            if (!user) return;

            const userRef = doc(db, "users", user.uid);
            const userSnap = await getDoc(userRef);

            if (userSnap.exists()) {
                setUserData(userSnap.data());
            }
        };

        fetchUserData();
    }, []);

    useEffect(() => {
        const fetchBookedTimes = async () => {
            try {
                const bookingsRef = collection(db, "bookings");
                const formattedDate = formatDate(date);
                const q = query(bookingsRef, where("date", "==", formattedDate));
                const snapshot = await getDocs(q);

                const times = snapshot.docs.map((doc) => doc.data().time);
                setBookedTimes(times);
            } catch (error) {
                console.error("Error fetching booked times:", error);
            }
        };

        fetchBookedTimes();
    }, [date]);

    // Fetch blocked times and booked times
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Format the current date to DD.MM.YYYY
                const formattedDate = formatDate(date);
                console.log('📅 Current date (ISO):', date, '-> Formatted:', formattedDate);

                // Fetch all blocked times
                const blockedRes = await apiGet("/api/blocked-times");
                if (blockedRes?.success) {
                    console.log('📅 All blocked times from API:', blockedRes.blockedTimes);
                    
                    // Filter for current date
                    const blockedForDate = blockedRes.blockedTimes
                        .filter(bt => {
                            const matches = bt.date === formattedDate;
                            if (!matches) console.log('  ❌ No match:', bt.date, 'vs', formattedDate);
                            else console.log('  ✅ Match found:', bt.date, 'time:', bt.time);
                            return matches;
                        })
                        .map(bt => bt.time);
                    
                    console.log('✅ Blocked times for', formattedDate, ':', blockedForDate);
                    setBlockedTimes(blockedForDate);
                }
            } catch (error) {
                console.error("Error fetching blocked times:", error);
            }
        };

        fetchData();
    }, [date]);

    const availableTimes = allTimes.filter((t) => !bookedTimes.includes(t) && !blockedTimes.includes(t));
    console.log('Available times after filtering:', availableTimes);
    console.log('Booked times:', bookedTimes);
    console.log('Blocked times:', blockedTimes);
    const isToday = date === todayStr;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const nextDays = useMemo(() => {
        const days = [];
        for (let i = 0; i < 4; i++) {
            const d = new Date();
            d.setDate(new Date().getDate() + i);
            const yyyy = d.getFullYear();
            const mm = pad(d.getMonth() + 1);
            const dd = pad(d.getDate());
            const iso = `${yyyy}-${mm}-${dd}`;
            days.push({ iso, label: i === 0 ? "Täna" : i === 1 ? "Homme" : `${dd}.${mm}` });
        }
        return days;
    }, []);

    const clearModel = () => {
        setModel("");
        setOtherModel("");
    };

    // Handle booking submit
    const onSubmit = async (e) => {
        e.preventDefault();

        const trimmedModel = model.trim();
        const fallbackModel = otherModel.trim();
        const isOther = trimmedModel === "__MUU__";

        if (isOther && !fallbackModel) {
            alert("Palun täida 'Muu mudel' väli.");
            return;
        }

        if (!isOther && !trimmedModel) {
            alert("Palun vali Saab mudel.");
            return;
        }

        if (!time) {
            alert("Palun vali aeg.");
            return;
        }

        // Check if the selected time is blocked
        if (blockedTimes.includes(time)) {
            alert("Valitud kellaaeg on blokeeritud ja pole saadaval.");
            return;
        }

        if (isToday) {
            const [h, m] = time.split(":").map(Number);
            const selectedMinutes = h * 60 + m;
            if (selectedMinutes <= currentMinutes) {
                alert("Minevikus aega broneerida ei saa, palun vali tulev aeg.");
                return;
            }
        }

        const payloadModel = isOther ? fallbackModel : trimmedModel;
        const payloadOther = isOther ? fallbackModel : "";

        const genForModel = SAAB_GENERATIONS.find((g) => g.models.includes(trimmedModel))?.id || generation;

        try {
            const user = auth.currentUser;
            if (!user) {
                alert("Sa pead olema sisse logitud, et broneerida aega.");
                return;
            }

            const { firstName, lastName, phone, email } = userData || {};
            const response = await apiPost("/api/bookings/create", {
                date: formatDate(date),
                time,
                userId: user.uid,
                generation,
                model: payloadModel,
                otherModel: payloadOther,
                generation: genForModel,
                carNumber,
                service,
                notes,
                name: `${firstName || ""} ${lastName || ""}`,
                email: email || user.email,
                phone: phone || "",
            });

            if (!response.success) {
                alert(response.error || "Broneerimine ebaõnnestus.");
                return;
            }

            const formattedDate = formatDate(date);

            setSuccess(`Aeg broneeritud: ${formattedDate} kell ${time}.`);
            setTime("");
            setCarNumber("");
            setService("");
            setNotes("");
            setModel("");
            setOtherModel("");

            navigate("/minu-broneeringud", {
                state: {
                    successMessage: `Aeg broneeritud: ${formattedDate} kell ${time}.`
                }
            });

        } catch (error) {
            console.error("Error saving booking:", error);
            alert("Broneerimisel tekkis viga, proovi uuesti.");
        }
    };

    const currentGeneration = SAAB_GENERATIONS.find((g) => g.id === generation) || SAAB_GENERATIONS[0];
    const modelsForGen = currentGeneration.models;

    return (
        <main className="main-wrapper">
            <div className="booking-container">
                <h2>Broneeri aeg</h2>
                {success && <div className="booking-success">{success}</div>}
                <form className="booking-form" onSubmit={onSubmit}>
                    <div className="form-row date-time">
                        <div className="form-group">
                            <label>Kuupäev</label>
                            <input
                                type="date"
                                value={date}
                                min={todayStr}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                            <div className="quick-days">
                                {nextDays.map((d) => (
                                    <button
                                        type="button"
                                        key={d.iso}
                                        className={`pill ${d.iso === date ? "active" : ""}`}
                                        onClick={() => setDate(d.iso)}
                                    >
                                        {d.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Aeg</label>
                            <div className="slot-grid">
                                {allTimes.map((t) => {
                                    const isBooked = bookedTimes.includes(t);
                                    const isBlocked = blockedTimes.includes(t);
                                    const [h, m] = t.split(":").map(Number);
                                    const pastToday = isToday && (h * 60 + m) <= currentMinutes;
                                    const isSelected = time === t;
                                    return (
                                        <button
                                            type="button"
                                            key={t}
                                            className={`slot-btn ${isSelected ? "selected" : ""} ${isBooked || pastToday || isBlocked ? "booked" : ""}`}
                                            disabled={isBooked || pastToday || isBlocked}
                                            onClick={() => setTime(t)}
                                        >
                                            {t}
                                        </button>
                                    );
                                })}
                            </div>
                            {availableTimes.length === 0 && (
                                <p className="muted">Kõik ajad on broneeritud, vali teine kuupäev.</p>
                            )}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Teenus</label>
                            <select
                                value={service}
                                onChange={(e) => setService(e.target.value)}
                                required
                            >
                                <option value="" disabled>Vali teenus</option>
                                <option value="Õlivahetus">Õlivahetus</option>
                                <option value="Diagnostika">Diagnostika</option>
                                <option value="Hooldus">Hooldus</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Lisamärkmed</label>
                            <input
                                type="text"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Näiteks: pidurid krigisevad"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Mudel</label>
                            <select
                                value={model}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setModel(val);
                                    if (val !== "__MUU__") {
                                        setOtherModel("");
                                    }
                                }}
                                required
                            >
                                <option value="" disabled>Vali mudel</option>
                                <option value="__MUU__">Muu</option>
                                {SAAB_GENERATIONS.map((gen) => (
                                    <optgroup key={gen.id} label={gen.title}>
                                        {gen.models.map((m) => (
                                            <option key={m} value={m}>
                                                {m}
                                            </option>
                                        ))}
                                    </optgroup>
                                ))}
                            </select>
                            {model && (
                                <button type="button" className="link-btn" onClick={clearModel}>
                                    Tühjenda valik
                                </button>
                            )}
                        </div>
                        {model === "__MUU__" && (
                            <div className="form-group">
                                <label>Muu mudel</label>
                                <input
                                    type="text"
                                    value={otherModel}
                                    onChange={(e) => setOtherModel(e.target.value)}
                                    placeholder="Näiteks: 900 eriline ümberehitus"
                                    required
                                />
                                <small className="muted">Täida kui mudelit nimekirjas pole.</small>
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label>Auto number</label>
                        <input
                            type="text"
                            placeholder="123 ABC"
                            value={carNumber}
                            onChange={(e) => setCarNumber(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="submit-button" disabled={!time}>
                        Kinnita broneering
                    </button>
                </form>
            </div>
        </main>
    );
}
