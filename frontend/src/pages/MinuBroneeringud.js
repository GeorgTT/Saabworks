import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, deleteDoc, doc, getDoc, updateDoc } from 'firebase/firestore';
import { EmailAuthProvider, reauthenticateWithCredential, verifyBeforeUpdateEmail } from 'firebase/auth';
import '../styles/MinuBroneeringud.css';
import { useLocation } from 'react-router-dom';

function MinuBroneeringud() {
    const [bookings, setBookings] = useState([]);
    const [messages, setMessages] = useState([]);
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const location = useLocation();
    const [banner, setBanner] = useState("");

    const [isEditing, setIsEditing] = useState(false);
    const [editFormData, setEditFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
    });
    const [editError, setEditError] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');

    useEffect(() => {
        if (location.state?.successMessage) {
            setBanner(location.state.successMessage)
        }
    }, [location.state]);

    useEffect(() => {
        if (userData && isEditing) {
            setEditFormData({
                firstName: userData.firstName || '',
                lastName: userData.lastName || '',
                email: userData.email || '',
                phone: userData.phone || ''
            });
            setCurrentPassword('');
            setEditError('');
        }
    }, [userData, isEditing]);

    const isBookingExpired = (date, time) => {
        const [day, month, year] = date.split('.');
        const [hours, minutes] = time.split(':');
        const bookingDate = new Date(year, month - 1, day, hours, minutes);
        return bookingDate < new Date();
    };

    const handleDeleteBooking = async (bookingId) => {
        if (!window.confirm("Kas oled kindel, et soovid selle broneeringu tühistada?")) return;

        try {
            await deleteDoc(doc(db, "bookings", bookingId));
            setBookings((prev) => prev.filter((b) => b.id !== bookingId));
            alert("Broneering tühistatud!");
        } catch (error) {
            console.error("Error deleting booking:", error);
            alert("Broneeringu tühistamine ebaõnnestus.");
        }
    };

    const handleFormChange = (e) => {
        setEditFormData({
            ...editFormData,
            [e.target.name]: e.target.value
        });
    };


    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setEditError('');

        const user = auth.currentUser;
        if (!user) {
            setEditError('Kasutaja pole sisse logitud.');
            return;
        }

        try {
            const isEmailChanging = editFormData.email !== userData.email;

            if (isEmailChanging) {
                if (!currentPassword) {
                    setEditError('Palun sisesta oma parool e-posti muutmiseks.');
                    return;
                }

                const credential = EmailAuthProvider.credential(
                    userData.email,
                    currentPassword
                );
                await reauthenticateWithCredential(user, credential);

                await verifyBeforeUpdateEmail(user, editFormData.email);

                setBanner("Saatsime uuele e-postile lingi e-posti kinnitamiseks. Palun ava enda e-post ja klõpsa kinnituse lingile.");

                setIsEditing(false);
                return;
            }

            const userRef = doc(db, "users", user.uid);
            await updateDoc(userRef, {
                firstName: editFormData.firstName,
                lastName: editFormData.lastName,
                phone: editFormData.phone,
            });

            setUserData(prev => ({ ...prev, ...editFormData }));
            setIsEditing(false);
            setBanner("Konto detailid edukalt uuendatud!");

        } catch (error) {
            console.error(error);
            setEditError(error.message);
        }
    };


    useEffect(() => {
        const fetchAllAndSyncEmail = async () => {
            try {
                const user = auth.currentUser;
                if (!user) return;

                const userRef = doc(db, "users", user.uid);
                const userSnap = await getDoc(userRef);
                if (userSnap.exists()) setUserData(userSnap.data());

                if (userSnap.exists() && userSnap.data().email !== user.email) {
                    await updateDoc(userRef, { email: user.email });
                    setUserData(prev => ({ ...prev, email: user.email }));
                    console.log("Firestore email synced with Auth.");
                }

                const bookingsRef = collection(db, "bookings");
                const bookingsQuery = query(bookingsRef, where("userId", "==", user.uid));
                const bookingsSnapshot = await getDocs(bookingsQuery);

                const userBookings = bookingsSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                const sortedBookings = userBookings.sort((a, b) => {
                    const [aDay, aMonth, aYear] = a.date.split(".");
                    const [bDay, bMonth, bYear] = b.date.split(".");
                    const dateA = new Date(`${aYear}-${aMonth}-${aDay}T${a.time}`);
                    const dateB = new Date(`${bYear}-${bMonth}-${bDay}T${b.time}`);
                    return dateB - dateA;
                });

                const messagesRef = collection(db, "contactMessages");
                const messagesQuery = query(messagesRef, where("email", "==", user.email));
                const messagesSnapshot = await getDocs(messagesQuery);

                const userMessages = messagesSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                const sortedMessages = userMessages.sort((a, b) =>
                    b.createdAt?.toDate() - a.createdAt?.toDate()
                );

                setBookings(sortedBookings);
                setMessages(sortedMessages);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching user data:", error);
                setLoading(false);
            }
        };

        fetchAllAndSyncEmail();
    }, []);


    return (
        <div className="minu-broneeringud">
            {banner && <div className="booking-success">{banner}</div>}

            <div className="account-section">
                <h1>Minu Konto</h1>

                {loading ? (
                    <p>Laadin...</p>
                ) : userData ? (
                    isEditing ? (
                        <form onSubmit={handleUpdateProfile} className="form-group">
                            <label>
                                Eesnimi:
                                <input
                                    type="text"
                                    name="firstName"
                                    value={editFormData.firstName}
                                    onChange={handleFormChange}
                                    required
                                />
                            </label>
                            <label>
                                Perekonnanimi:
                                <input
                                    type="text"
                                    name="lastName"
                                    value={editFormData.lastName}
                                    onChange={handleFormChange}
                                    required
                                />
                            </label>
                            <label>
                                Email:
                                <input
                                    type="email"
                                    name="email"
                                    value={editFormData.email}
                                    onChange={handleFormChange}
                                    required
                                />
                            </label>
                            {editFormData.email !== userData.email && (
                                <label className="password-prompt">
                                    Sisesta parool e-posti muutmiseks:
                                    <input
                                        type="password"
                                        name="currentPassword"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        required
                                    />
                                </label>
                            )}
                            <label>
                                Telefon:
                                <input
                                    type="tel"
                                    name="phone"
                                    value={editFormData.phone}
                                    onChange={handleFormChange}
                                />
                            </label>
                            {editError && <p className="error-message">{editError}</p>}
                            <div className="edit-actions">
                                <button type="submit" className="btn-primary">Salvesta</button>
                                <button type="button" className="btn-primary" onClick={() => setIsEditing(false)}>Tühista</button>
                            </div>
                        </form>
                    ) : (
                        <div className="account-details-view">
                            <p><strong>Nimi:</strong> {userData.firstName} {userData.lastName}</p>
                            <p><strong>Email:</strong> {userData.email}</p>
                            <p><strong>Telefon:</strong> {userData.phone}</p>
                            <button className="btn-primary" onClick={() => setIsEditing(true)}>Muuda andmeid</button>
                        </div>
                    )
                ) : (
                    <p>Andmed puuduvad.</p>
                )}
            </div>
            <div className="split-container">
                <div className="left-side">
                    <div className="header-container">
                        <h1>Minu Broneeringud</h1>
                    </div>
                    {loading ? (
                        <p>Laadin...</p>
                    ) : bookings.length === 0 ? (
                        <p>Sul pole ühtegi broneeringut.</p>
                    ) : (
                        <div className="bookings-grid">
                            {bookings.map((booking) => (
                                <div key={booking.id} className="booking-card">
                                    <div className="message-header">
                                        <h3>Broneering</h3>
                                        {isBookingExpired(booking.date, booking.time) ? (
                                            <span className="status-badge expired">Möödunud</span>
                                        ) : (
                                            <span className="status-badge active">Tulemas</span>
                                        )}
                                    </div>
                                    <p><strong>Kuupäev:</strong> {booking.date}</p>
                                    <p><strong>Kellaaeg:</strong> {booking.time}</p>
                                    <p><strong>Mudel:</strong> {booking.otherModel?.trim() || booking.model || "Määramata"}</p>
                                    <p><strong>Teenus:</strong> {booking.service}</p>
                                    <p><strong>Reg.nr:</strong> {booking.carNumber}</p>
                                    <p><strong>Lisainfo:</strong> {booking.notes || 'Puudub'}</p>
                                    <button
                                        className="delete-btn"
                                        onClick={() => handleDeleteBooking(booking.id)}
                                    >
                                        Tühista
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="divider"></div>

                <div className="right-side">
                    <div className="header-container">
                        <h1>Minu Sõnumid</h1>
                    </div>
                    {loading ? (
                        <p>Laadin...</p>
                    ) : messages.length === 0 ? (
                        <p>Sul pole ühtegi saadetud sõnumit.</p>
                    ) : (
                        <div className="messages-grid">
                            {messages.map((message) => (
                                <div key={message.id} className="message-card">
                                    <div className="message-header">
                                        <h3>{message.subject}</h3>

                                        {!message.reply ? (
                                            <span className="status-badge">Ootab vastust</span>
                                        ) : (
                                            <span className="status-badge-answered">Vastuse saanud</span>
                                        )}
                                    </div>
                                    <p><strong>Saadetud:</strong> {message.createdAt?.toDate().toLocaleDateString('et-EE')}</p>
                                    <p><strong>Teema:</strong> {message.subject}</p>
                                    <p><strong>Sõnum:</strong> {message.message}</p>
                                    {message.reply && (
                                        <p><strong>Vastus:</strong> {message.reply}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default MinuBroneeringud;