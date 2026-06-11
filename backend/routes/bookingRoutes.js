import express from "express";
import admin from "../firebaseAdmin.js";

const router = express.Router();
const db = admin.firestore();

// Create a booking (with double-booking protection)
router.post("/create", async (req, res) => {
    const {
        date,
        time,
        userId,
        name,
        email,
        phone,
        carNumber,
        notes,
        service,
        model,
        otherModel
    } = req.body;

    if (!date || !time || !userId) {
        return res.status(400).json({ error: "Vajalikud väljad on täitmata" });
    }

    const bookingKey = `${date}_${time}`;
    const bookingRef = db.collection("bookings").doc(bookingKey);
    const blockedKey = `${date}_${time}`;
    const blockedRef = db.collection("blockedTimes").doc(blockedKey);

    try {
        await db.runTransaction(async (t) => {
            // Check if time slot is blocked
            const blockedDoc = await t.get(blockedRef);
            if (blockedDoc.exists) {
                throw new Error("Valitud kellaaeg on blokeeritud!");
            }

            // Check if time slot is already booked
            const bookingDoc = await t.get(bookingRef);
            if (bookingDoc.exists) {
                throw new Error("See aeg on juba broneeritud!");
            }

            t.set(bookingRef, {
                date,
                time,
                userId,
                name,
                email,
                phone,
                carNumber,
                notes: notes ?? "",
                service,
                model: model ?? "",
                otherModel: otherModel ?? "",
                createdAt: admin.firestore.Timestamp.now()
            });
        });

        res.json({ success: true, message: "Broneering on edukalt loodud!" });
    } catch (err) {
        console.error(err);
        res.status(409).json({ error: err.message });
    }
});

// List all bookings
router.get("/", async (req, res) => {
    try {
        // Avoid ordering by 'createdAt' here to prevent potential index/field issues.
        const snapshot = await db.collection("bookings").get();
        const bookings = [];
        snapshot.forEach((doc) => {
            bookings.push({ id: doc.id, ...doc.data() });
        });
        res.json({ success: true, bookings });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Ei õnnestu broneeringuid laadida" });
    }
});

// Update a booking by id (only time and service allowed)
router.put("/:id", async (req, res) => {
    const { id } = req.params;
    const updates = req.body ?? {};

    if (!id) return res.status(400).json({ error: "Puudub broneeringu ID" });

    try {
        const docRef = db.collection('bookings').doc(id);
        const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: 'Broneeringut ei leitud' });

        const data = doc.data();

        // Only allow updating time and service through this endpoint.
        let wantTime = typeof updates.time === 'string' ? updates.time.trim() : undefined;
        const wantService = 'service' in updates ? updates.service : undefined;

        console.log('DEBUG: id=', id, 'updates=', updates, 'wantTime=', wantTime, 'wantService=', wantService);
        console.log('DEBUG: data.time=', data.time, 'data.service=', data.service);

        if (!wantTime && wantService === undefined) {
            return res.status(400).json({ error: 'Uuendatavaid välju ei leitud' });
        }

        // Normalize time format: if it's HH:MM, convert to HH:MM:SS for comparison
        if (wantTime && !wantTime.includes(':')) {
            wantTime = wantTime + ':00';
        }
        // If incoming is HH:MM and existing is HH:MM:SS, pad the incoming
        if (wantTime && wantTime.split(':').length === 2 && data.time && data.time.split(':').length === 3) {
            wantTime = wantTime + ':00';
        }

        console.log('DEBUG: after normalize - wantTime=', wantTime, 'comparing:', wantTime !== data.time);

        // If time is changing and different from current, we need to create a new doc with new id
        if (wantTime && wantTime !== data.time) {
            const newId = `${data.date}_${wantTime}`;
            const newRef = db.collection('bookings').doc(newId);

            // Use a transaction to ensure we don't overwrite an existing booking and atomically move
            await db.runTransaction(async (t) => {
                const existing = await t.get(newRef);
                if (existing.exists) {
                    throw new Error('Valitud kellaaeg on juba broneeritud');
                }

                const newDoc = {
                    ...data,
                    time: wantTime,
                    service: wantService !== undefined ? wantService : data.service,
                    // preserve createdAt if present
                    createdAt: data.createdAt ?? admin.firestore.Timestamp.now(),
                };

                t.set(newRef, newDoc);
                t.delete(docRef);
            });

            const newSnap = await db.collection('bookings').doc(newId).get();
            return res.json({ success: true, booking: { id: newId, ...newSnap.data() } });
        }

        // Otherwise only update service (or no-op if same)
        const updatesPayload = {};
        if (wantService !== undefined && wantService !== data.service) updatesPayload.service = wantService;

        if (Object.keys(updatesPayload).length === 0) {
            return res.status(400).json({ error: 'Muutusi ei tuvastatud' });
        }

        await docRef.update(updatesPayload);
        const updated = (await docRef.get()).data();
        res.json({ success: true, booking: { id, ...updated } });
    } catch (err) {
        console.error(err);
        // If transaction failed due to slot taken, return 409
        if (err.message && err.message.includes('broneeritud')) {
            return res.status(409).json({ error: err.message });
        }
        res.status(500).json({ error: 'Ei õnnestunud broneeringut uuendada' });
    }
});

// Delete a booking by id
router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: "Puudub broneeringu ID" });

    try {
        const docRef = db.collection('bookings').doc(id);
        const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: 'Broneeringut ei leitud' });

        await docRef.delete();
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ei õnnestunud broneeringut kustutada' });
    }
});

export default router;
