import React, { useEffect, useState, useMemo } from 'react';
import { apiGet, apiPut, apiDelete, apiPost } from '../utils/api';
import '../styles/AdminPaneel.css';

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function formatDateDDMMYYYY(d) {
    return `${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}`;
}
function formatDate(dateStr) {
    const [year, month, day] = dateStr.split("-");
    return `${day}.${month}.${year}`;
}
function dateToISO(ddmmyyyy) {
    if (!ddmmyyyy) return '';
    const [day, month, year] = ddmmyyyy.split(".");
    return `${year}-${month}-${day}`;
}

export default function AdminPage() {
    const [bookings, setBookings] = useState([]);
    const [messages, setMessages] = useState([]);
    const [blockedTimes, setBlockedTimes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(true);
    const [loadingBlockedTimes, setLoadingBlockedTimes] = useState(true);
    const [viewMode, setViewMode] = useState('bookings'); // 'bookings', 'messages', or 'blockedTimes'
    const [editingId, setEditingId] = useState(null);
    const [editValues, setEditValues] = useState({});
    const [messageModalOpen, setMessageModalOpen] = useState(false);
    const [mailModalOpen, setMailModalOpen] = useState(false);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [mailSubject, setMailSubject] = useState('');
    const [mailBody, setMailBody] = useState('');
    const [mailSending, setMailSending] = useState(false);
    const [blockedDate, setBlockedDate] = useState('');
    const [blockedTime, setBlockedTime] = useState('');
    const unreadMessages = useMemo(() => messages.filter((m) => !m.reply).length, [messages]);

    // Calendar state
    const [viewMonth, setViewMonth] = useState(() => {
        const d = new Date();
        d.setDate(1);
        return d;
    });
    const [selectedDate, setSelectedDate] = useState(() => formatDateDDMMYYYY(new Date()));
    const [modalOpen, setModalOpen] = useState(false);

    useEffect(() => { fetchBookings(); fetchMessages(); fetchBlockedTimes(); }, []);

    async function fetchBookings() {
        setLoading(true);
        try {
            const res = await apiGet('/api/bookings');
            if (res?.success) {
                setBookings(res.bookings ?? []);
            } else {
                console.error('Failed to load bookings', res);
            }
        } catch (err) {
            console.error('Error fetching bookings', err);
        } finally {
            setLoading(false);
        }
    }

    async function fetchMessages() {
        setLoadingMessages(true);
        try {
            const res = await apiGet('/api/messages');
            if (res?.success) {
                setMessages(res.messages ?? []);
            } else {
                console.error('Failed to load messages', res);
            }
        } catch (err) {
            console.error('Error fetching messages', err);
        } finally {
            setLoadingMessages(false);
        }
    }

    async function fetchBlockedTimes() {
        setLoadingBlockedTimes(true);
        try {
            const res = await apiGet('/api/blocked-times');
            if (res?.success) {
                setBlockedTimes(res.blockedTimes ?? []);
            } else {
                console.error('Failed to load blocked times', res);
            }
        } catch (err) {
            console.error('Error fetching blocked times', err);
        } finally {
            setLoadingBlockedTimes(false);
        }
    }

    async function addBlockedTime() {
        if (!blockedDate || !blockedTime) {
            alert('Palun sisesta kuupäev ja kellaaeg');
            return;
        }

        // Trim and validate date format
        const trimmedDate = blockedDate.trim();
        if (!/^\d{2}\.\d{2}\.\d{4}$/.test(trimmedDate)) {
            alert('Kuupäeva formaat peab olema DD.MM.YYYY');
            return;
        }

        // Normalize time to HH:00 format (e.g., 14:30 → 14:00)
        const [hours] = blockedTime.split(':');
        const normalizedTime = `${hours}:00`;

        console.log('🟣 Adding blocked time:', { date: trimmedDate, time: normalizedTime });

        try {
            const res = await apiPost('/api/blocked-times/create', {
                date: trimmedDate,
                time: normalizedTime
            });

            if (res?.success) {
                alert('Kellaaeg edukalt blokeeritud');
                setBlockedDate('');
                setBlockedTime('');
                await fetchBlockedTimes();
            } else {
                console.error('Response error:', res);
                alert(res?.error || 'Blokeerimine ebaõnnestus');
            }
        } catch (err) {
            console.error('Error adding blocked time', err);
            alert('Serveri viga: ' + err.message);
        }
    }

    async function removeBlockedTime(id) {
        if (!window.confirm('Kas soovid selle kellaaja blokeeringu eemaldada?')) return;

        try {
            const res = await apiDelete(`/api/blocked-times/${id}`);
            if (res?.success) {
                alert('Blokeeringu edukalt eemaldatud');
                await fetchBlockedTimes();
            } else {
                alert(res?.error || 'Eemaldamine ebaõnnestus');
            }
        } catch (err) {
            console.error('Error removing blocked time', err);
            alert('Serveri viga');
        }
    }

    // Precompute bookings grouped by date string "DD.MM.YYYY"
    const bookingsByDate = useMemo(() => {
        const m = {};
        for (const b of bookings) {
            const k = (b.date || '').trim();
            if (!k) continue;
            if (!m[k]) m[k] = [];
            m[k].push(b);
        }
        return m;
    }, [bookings]);

    function startEdit(booking) {
        setEditingId(booking.id);
        // Only allow editing time and service
        setEditValues({
            time: booking.time || '',
            service: booking.service || ''
        });
    }

    function cancelEdit() {
        setEditingId(null);
        setEditValues({});
    }

    async function saveEdit(id) {
        try {
            const payload = {};
            if (typeof editValues.time === 'string') payload.time = editValues.time;
            if (typeof editValues.service !== 'undefined') payload.service = editValues.service;

            const res = await apiPut(`/api/bookings/${id}`, payload);
            if (res?.success) {
                // If id changed (time change), replace the old entry with the returned booking
                const updatedBooking = res.booking;
                setBookings((prev) => {
                    const withoutOld = prev.filter(b => b.id !== id);
                    // remove any existing with same id (in case)
                    const filtered = withoutOld.filter(b => b.id !== updatedBooking.id);
                    return [...filtered, updatedBooking];
                });
                cancelEdit();
                alert('Broneering uuendatud');
            } else {
                console.error('Update failed', res);
                alert('Uuendamine ebaõnnestus');
            }
        } catch (err) {
            console.error('Error updating booking', err);
            alert('Viga serveriga');
        }
    }

    async function handleDelete(id) {
        if (!window.confirm('Oled kindel, et soovid selle broneeringu kustutada?')) return;
        try {
            const res = await apiDelete(`/api/bookings/${id}`);
            if (res?.success) {
                setBookings((prev) => prev.filter(b => b.id !== id));
                alert('Broneering kustutatud');
            } else {
                console.error('Delete failed', res);
                alert('Kustutamine ebaõnnestus');
            }
        } catch (err) {
            console.error('Error deleting booking', err);
            alert('Viga serveriga');
        }
    }

    function fmtCreatedAt(createdAt) {
        if (!createdAt) return '';
        if (typeof createdAt.toDate === 'function') {
            return createdAt.toDate().toLocaleString('et-EE');
        }
        // Firestore serverTimestamp sometimes arrives as an object with _seconds/_nanoseconds
        if (createdAt.seconds) {
            return new Date(createdAt.seconds * 1000).toLocaleString('et-EE');
        }
        if (createdAt._seconds) {
            return new Date(createdAt._seconds * 1000).toLocaleString('et-EE');
        }
        return String(createdAt);
    }

    // Calendar helpers
    function prevMonth() {
        setViewMonth(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
    }
    function nextMonth() {
        setViewMonth(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));
    }

    function buildMonthGrid(date) {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1).getDay(); // 0 (Sun) - 6
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const grid = [];
        // Align to Monday start? In Estonia week often Mon-Sun. We'll show Mon..Sun.
        // Convert JS getDay() (Sun=0) to Mon-start index
        const startOffset = (firstDay + 6) % 7; // 0 = Monday

        // previous month's tail
        const prevMonthDays = startOffset;
        const totalCells = Math.ceil((prevMonthDays + daysInMonth) / 7) * 7;

        for (let i = 0; i < totalCells; i++) {
            const dayIndex = i - prevMonthDays + 1;
            let cell = { inMonth: true, day: dayIndex, dateObj: null };
            if (dayIndex < 1) {
                const prevDate = new Date(year, month, dayIndex);
                cell = { inMonth: false, day: prevDate.getDate(), dateObj: prevDate };
            } else if (dayIndex > daysInMonth) {
                const nextDate = new Date(year, month, dayIndex);
                cell = { inMonth: false, day: nextDate.getDate(), dateObj: nextDate };
            } else {
                const d = new Date(year, month, dayIndex);
                cell = { inMonth: true, day: dayIndex, dateObj: d };
            }
            grid.push(cell);
        }
        return grid;
    }

    const monthGrid = useMemo(() => buildMonthGrid(viewMonth), [viewMonth, bookingsByDate]);

    // bookings for selected date
    const selectedBookings = bookingsByDate[selectedDate] ?? [];

    function parseTimeToMinutes(t) {
        if (!t) return 0;
        // Accept formats like "8:00" or "08:00" or "08:00:00"
        const parts = String(t).split(':');
        const hh = parseInt(parts[0], 10) || 0;
        const mm = parseInt(parts[1], 10) || 0;
        return hh * 60 + mm;
    }

    function openDayModal(dateStr) {
        setSelectedDate(dateStr);
        setModalOpen(true);
    }

    function openTomorrowBookings() {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        openDayModal(formatDateDDMMYYYY(tomorrow));
    }

    function openMessageModal(msg) {
        setSelectedMessage(msg);
        setReplyText(msg.reply || '');
        setMessageModalOpen(true);
    }

    function openMailModal(msg) {
        setSelectedMessage(msg);
        setMailSubject(msg.subject || '');
        setMailBody('');
        setMailModalOpen(true);
    }

    async function sendMailToUser() {
        if (!selectedMessage) return;
        if (!mailSubject.trim()) {
            alert('Palun sisesta e-kirja teema');
            return;
        }
        if (!mailBody.trim()) {
            alert('Palun sisesta e-kirja sisu');
            return;
        }
        setMailSending(true);
        try {
            const res = await apiPost(`/api/messages/${selectedMessage.id}/mail`, {
                subject: mailSubject,
                body: mailBody,
            });
            if (res?.success) {
                setMessages(prev => prev.map(m => m.id === res.message.id ? res.message : m));
                setMailModalOpen(false);
                setMailBody('');
                setMailSubject('');
                alert('E-kiri saadetud');
            } else {
                console.error('Mail API error', res);
                alert(res?.error || 'E-kirja saatmine ebaõnnestus');
            }
        } catch (err) {
            console.error('Mail send failed', err);
            alert('Viga e-kirja saatmisel');
        } finally {
            setMailSending(false);
        }
    }

    function csvEscape(v) {
        if (v === undefined || v === null) return '';
        const s = String(v);
        if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')) {
            return '"' + s.replace(/"/g, '""') + '"';
        }
        return s;
    }

    function exportCsvForDate(dateStr) {
        const arr = bookingsByDate[dateStr] ?? [];
        const rows = [];
        const headers = ['id','date','time','service','name','email','phone','carNumber','model','otherModel','notes','createdAt'];
        rows.push(headers.join(','));
        for (const b of arr) {
            const created = fmtCreatedAt(b.createdAt);
            const row = [b.id, b.date, b.time, b.service, b.name, b.email, b.phone, b.carNumber, b.model || '', b.otherModel || '', b.notes || '', created].map(csvEscape).join(',');
            rows.push(row);
        }

        const csv = rows.join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bookings_${dateStr.replace(/\./g,'-')}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    return (
        <div className={`admin-shell ${viewMode}`}>
            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <h2>Admin paneel</h2>
                    <p>Halda broneeringuid ja sõnumeid kiiresti.</p>
                </div>
                <nav className="admin-nav">
                    <button
                        className={`admin-nav-btn ${viewMode === 'bookings' ? 'active' : ''}`}
                        onClick={() => setViewMode('bookings')}
                    >
                        <span className="admin-nav-icon" aria-hidden>📅</span>
                        <div className="admin-nav-text">
                            <strong>Broneeringud</strong>
                            <small>{bookings.length} kokku</small>
                        </div>
                    </button>
                    <button
                        className={`admin-nav-btn ${viewMode === 'messages' ? 'active' : ''}`}
                        onClick={() => setViewMode('messages')}
                    >
                        <span className="admin-nav-icon" aria-hidden>✉️</span>
                        <div className="admin-nav-text">
                            <strong>Sõnumid</strong>
                            <small>{unreadMessages} vastamata</small>
                        </div>
                    </button>
                    <button
                        className={`admin-nav-btn ${viewMode === 'blockedTimes' ? 'active' : ''}`}
                        onClick={() => setViewMode('blockedTimes')}
                    >
                        <span className="admin-nav-icon" aria-hidden>⏱</span>
                        <div className="admin-nav-text">
                            <strong>Blokeeritud ajad</strong>
                            <small>{blockedTimes.length} aktiivset</small>
                        </div>
                    </button>
                </nav>
                <div className="admin-sidebar-foot">
                    <button onClick={() => openDayModal(formatDateDDMMYYYY(new Date()))} className="admin-sidebar-quick">
                        Vaata tänaseid broneeringuid
                    </button>
                    <button onClick={openTomorrowBookings} className="admin-sidebar-quick ghost">
                        Vaata homseid broneeringuid
                    </button>
                </div>
            </aside>

        <div className="admin-main">
            <div className="admin-main-content">
            {viewMode === 'bookings' && (
                <div className="admin-bookings-grid">
                    <div className="admin-calendar">
                        <div className="calendar-header">
                            <button onClick={prevMonth}>◀</button>
                            <div className="calendar-header-title">{viewMonth.toLocaleString('et-EE', { month: 'long', year: 'numeric' })}</div>
                            <button onClick={nextMonth}>▶</button>
                        </div>

                        <div className="calendar-grid">
                            {['E', 'T', 'K', 'N', 'R', 'L', 'P'].map((h) => (
                                <div key={h} className="calendar-day-header">{h}</div>
                            ))}
                            {monthGrid.map((cell, idx) => {
                                const dateStr = cell.dateObj ? formatDateDDMMYYYY(cell.dateObj) : '';
                                const count = dateStr ? (bookingsByDate[dateStr]?.length ?? 0) : 0;
                                const isSelected = dateStr === selectedDate;
                                const hasBookings = count > 0;
                                return (
                                    <div key={idx} className="calendar-cell">
                                        <button
                                            onClick={() => { if (dateStr) openDayModal(dateStr); }}
                                            className={`calendar-day-button ${isSelected ? 'selected' : ''} ${hasBookings ? 'has-bookings' : ''} ${!cell.inMonth ? 'out-of-month' : 'in-month'}`}
                                        >
                                            <div className="calendar-day-number">{cell.day}</div>
                                            {count > 0 && (
                                                <div className="calendar-booking-count">{count}</div>
                                            )}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="calendar-note">
                            <p>Klõpsa kuupäeval, et vaadata selle päeva broneeringuid.</p>
                        </div>
                    </div>
                </div>
            )}

            {viewMode === 'messages' && (
                <div className="admin-content-card">
                    <h2>Sõnumid</h2>
                    {loadingMessages ? (
                        <p>Laadin sõnumeid...</p>
                        ) : messages.length === 0 ? (
                            <p>Hetkel pole sõnumeid.</p>
                        ) : (
                            <div className="messages-list">
                                {messages.map(m => {
                                    const answered = !!m.reply;
                                    return (
                                        <div
                                            key={m.id}
                                            className={`message-item ${answered ? 'message-answered' : ''}`}
                                        >
                                            <div className="message-meta">
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    {answered && <span className="message-check" aria-hidden>✔</span>}
                                                    <strong>{m.subject || '(teema puudub)'}</strong>
                                                </div>
                                                <div style={{ fontSize: 12 }}>{m.name} — {fmtCreatedAt(m.createdAt)}</div>
                                            </div>
                                            <div className="message-actions">
                                                {/* If answered, only show "Vaata", otherwise show "Vaata / Vasta" */}
                                                <button className="message-action-btn" onClick={() => openMessageModal(m)}>{answered ? 'Vaata' : 'Vaata / Vasta'}</button>
                                                <button
                                                    className="message-action-btn"
                                                    onClick={() => openMailModal(m)}
                                                    disabled={!m.email}
                                                >
                                                    Mail
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                </div>
            )}

            {viewMode === 'blockedTimes' && (
                <div className="admin-content-card">
                    <h2>Blokeeritud ajad</h2>
                    {loadingBlockedTimes ? (
                        <p>Laadin blokeeritud kellaaegu...</p>
                    ) : (
                        <div>
                            <div className="blocked-card">
                                <h3>Lisa blokeeritud kellaaeg</h3>
                                <div className="blocked-form-row">
                                    <div className="blocked-form-field">
                                        <label><strong>Kuupäev</strong></label>
                                        <input
                                            className="blocked-date-input"
                                            type="date"
                                            value={blockedDate ? dateToISO(blockedDate) : ''}
                                            onChange={(e) => setBlockedDate(formatDate(e.target.value))}
                                        />
                                    </div>
                                    <button type="button" className="blocked-add-btn" onClick={addBlockedTime}>Lisa</button>
                                </div>

                                <div className="blocked-pill-row">
                                    {Array.from({ length: 7 }, (_, i) => {
                                        const d = new Date();
                                        d.setDate(d.getDate() + i);
                                        const formatted = formatDateDDMMYYYY(d);
                                        const label = i === 0 ? 'Täna' : i === 1 ? 'Homme' : formatted.substring(0, 5);
                                        const isActive = blockedDate === formatted;
                                        return (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => setBlockedDate(formatted)}
                                                className={`blocked-pill ${isActive ? 'active' : ''}`}
                                            >
                                                {label}
                                            </button>
                                        );
                                    })}
                                </div>

                                {blockedDate && (
                                    <div className="blocked-slots">
                                        <label><strong>Kellaajad</strong></label>
                                        <div className="blocked-slot-grid">
                                            {Array.from({ length: 9 }, (_, i) => {
                                                const hour = i + 9;
                                                const timeSlot = `${String(hour).padStart(2, '0')}:00`;
                                                const isSelected = blockedTime === timeSlot;
                                                return (
                                                    <button
                                                        key={timeSlot}
                                                        type="button"
                                                        onClick={() => setBlockedTime(timeSlot)}
                                                        className={`blocked-slot ${isSelected ? 'active' : ''}`}
                                                    >
                                                        {timeSlot}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                            </div>

                            {blockedTimes.length === 0 ? (
                                <p>Pole blokeeritud aegu.</p>
                            ) : (
                                <div className="blocked-times-list">
                                    {blockedTimes.map((bt) => (
                                        <div key={bt.id} className="blocked-entry">
                                            <div className="blocked-entry-info">
                                                <strong>{bt.date}</strong> — {bt.time}
                                            </div>
                                            <button className="blocked-remove-btn" onClick={() => removeBlockedTime(bt.id)}>Eemalda</button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
            </div>


            {/* Modal for showing bookings for the selected date */}
            {modalOpen && (
                <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Broneeringud — {selectedDate}</h3>
                            <div className="modal-actions">
                                <button className="modal-export-button" onClick={() => exportCsvForDate(selectedDate)}>Export CSV</button>
                                <button onClick={() => setModalOpen(false)}>Sulge</button>
                            </div>
                        </div>

                        {loading ? (
                            <p>Laadin...</p>
                        ) : (bookingsByDate[selectedDate] ?? []).length === 0 ? (
                            <p>Sel kuupäeval pole broneeringuid.</p>
                        ) : (
                            <div className="bookings-list">
                                {(bookingsByDate[selectedDate] ?? []).slice().sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time)).map((b) => (
                                    <div key={b.id} className="booking-card">
                                        <div className="booking-header">
                                            <div>
                                                {editingId === b.id ? (
                                                    <div className="booking-edit-inputs">
                                                        <input type="time" value={editValues.time} onChange={(e) => setEditValues(v => ({ ...v, time: e.target.value }))} />
                                                        <input value={editValues.service} onChange={(e) => setEditValues(v => ({ ...v, service: e.target.value }))} />
                                                    </div>
                                                ) : (
                                                    <div className="booking-time-service"><strong>{b.time}</strong> — {b.service}</div>
                                                )}
                                            </div>
                                            <div className="booking-actions">
                                                {editingId === b.id ? (
                                                    <>
                                                        <button onClick={() => saveEdit(b.id)}>Salvesta</button>
                                                        <button onClick={cancelEdit}>Tühista</button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button onClick={() => startEdit(b)}>Muuda</button>
                                                        <button onClick={() => { handleDelete(b.id); }} >Kustuta</button>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        <div className="booking-details">
                                            <div className="booking-detail-item">
                                                <strong>Nimi</strong>
                                                <div>{b.name}</div>
                                            </div>
                                            <div className="booking-detail-item">
                                                <strong>Email</strong>
                                                <div>{b.email}</div>
                                            </div>
                                            <div className="booking-detail-item">
                                                <strong>Telefon</strong>
                                                <div>{b.phone}</div>
                                            </div>
                                                    <div className="booking-detail-item">
                                                        <strong>Auto</strong>
                                                        <div>{b.carNumber}</div>
                                                    </div>
                                                    <div className="booking-detail-item">
                                                        <strong>Mudel</strong>
                                                        <div>{b.model || b.otherModel || '-'}</div>
                                                    </div>
                                            <div className="booking-detail-item full-width">
                                                <strong>Lisainfo</strong>
                                                <div>{b.notes || '-'}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Message modal */}
            {messageModalOpen && selectedMessage && (
                <div className="modal-backdrop" onClick={() => setMessageModalOpen(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Sõnum — {selectedMessage.subject || 'Teema'}</h3>
                            <div className="modal-actions">
                                <button onClick={() => setMessageModalOpen(false)}>Sulge</button>
                            </div>
                        </div>
                        <div>
                            <p><strong>Saaja:</strong> {selectedMessage.name} ({selectedMessage.email})</p>
                            <p><strong>Saadud:</strong> {fmtCreatedAt(selectedMessage.createdAt)}</p>
                            <hr />
                            <p style={{ whiteSpace: 'pre-wrap' }}><strong>Sõnum:</strong>{selectedMessage.message}</p>
                            <hr />
                            <div>
                                <label><strong>Vastus</strong></label>
                                <textarea
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    style={{ width: '100%', minHeight: 120 }}
                                    disabled={!!selectedMessage.reply}
                                />
                            </div>
                            <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                                {/* If message already has a reply, disable answering */}
                                {selectedMessage.reply ? (
                                    <button disabled className="answered-label">Vastatud</button>
                                ) : (
                                    <button onClick={async () => {
                                        try {
                                            const res = await apiPut(`/api/messages/${selectedMessage.id}`, { reply: replyText });
                                            if (res?.success) {
                                                // update local list
                                                setMessages(prev => prev.map(mm => mm.id === selectedMessage.id ? res.message : mm));
                                                setSelectedMessage(res.message);
                                                alert('Vastus salvestatud');
                                            } else {
                                                console.error('Failed to save reply', res);
                                                alert('Vastuse salvestamine ebaõnnestus');
                                            }
                                        } catch (err) {
                                            console.error('Error saving reply', err);
                                            alert('Serveri viga');
                                        }
                                    }}>Vasta</button>
                                )}
                                <button onClick={async () => {
                                    if (!window.confirm('Kas soovid selle sõnumi kustutada?')) return;
                                    try {
                                        const res = await apiDelete(`/api/messages/${selectedMessage.id}`);
                                        if (res?.success) {
                                            setMessages(prev => prev.filter(p => p.id !== selectedMessage.id));
                                            setMessageModalOpen(false);
                                            alert('Sõnum kustutatud');
                                        } else {
                                            console.error('Delete failed', res);
                                            alert('Kustutamine ebaõnnestus');
                                        }
                                    } catch (err) {
                                        console.error('Error deleting message', err);
                                        alert('Serveri viga');
                                    }
                                }}>Kustuta</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {mailModalOpen && selectedMessage && (
                <div className="modal-backdrop" onClick={() => setMailModalOpen(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Saada e-kiri — {selectedMessage.name}</h3>
                            <div className="modal-actions">
                                <button onClick={() => setMailModalOpen(false)}>Sulge</button>
                            </div>
                        </div>
                        <div>
                            <p><strong>Saaja:</strong> {selectedMessage.name} ({selectedMessage.email})</p>
                            <div style={{ marginBottom: 10 }}>
                                <label><strong>Teema</strong></label>
                                <input
                                    type="text"
                                    value={mailSubject}
                                    onChange={(e) => setMailSubject(e.target.value)}
                                    style={{ width: '100%', padding: 8, marginTop: 4 }}
                                />
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <label><strong>Sõnum</strong></label>
                                <textarea
                                    value={mailBody}
                                    onChange={(e) => setMailBody(e.target.value)}
                                    style={{ width: '100%', minHeight: 160 }}
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                                <button onClick={() => setMailModalOpen(false)}>Loobu</button>
                                <button onClick={sendMailToUser} disabled={mailSending}>
                                    {mailSending ? 'Saadan...' : 'Saada e-kiri'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
        </div>
    );
}
