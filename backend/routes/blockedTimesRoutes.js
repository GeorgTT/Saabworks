import express from "express";
import admin from "../firebaseAdmin.js";

console.log('blockedTimesRoutes module loaded');

const router = express.Router();
const db = admin.firestore();

// List all blocked times
router.get("/", async (req, res) => {
    try {
        const snapshot = await db.collection("blockedTimes").get();
        const blockedTimes = [];
        snapshot.forEach((doc) => {
            blockedTimes.push({ id: doc.id, ...doc.data() });
        });
        res.json({ success: true, blockedTimes });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Ei õnnestu blokeeritud aegu laadida" });
    }
});

// Create a blocked time (date_time format)
router.post("/create", async (req, res) => {
    const { date, time } = req.body;

    console.log('🔵 POST /api/blocked-times/create - Received:', { date, time });

        if (!date || !time) {
        console.log('❌ Missing date or time');
        return res.status(400).json({ error: "Kuupäev ja kellaaeg on vajalikud" });
    }

    const blockedKey = `${date}_${time}`;
    console.log('🟡 Creating blocked time with key:', blockedKey);
    const blockedRef = db.collection("blockedTimes").doc(blockedKey);

    try {
        // Check if already blocked
        const doc = await blockedRef.get();
        if (doc.exists) {
            console.log('⚠️ Time slot already blocked:', blockedKey);
            return res.status(409).json({ error: "See kellaaeg on juba blokeeritud" });
        }

        console.log('💾 Writing to Firestore...');
        await blockedRef.set({
            date,
            time,
            createdAt: admin.firestore.Timestamp.now()
        });

    console.log('✅ Successfully blocked time:', blockedKey);
    res.json({ success: true, message: "Kellaaeg edukalt blokeeritud" });
    } catch (err) {
        console.error('❌ Error in POST /create:', err);
        console.error('Error details:', err.message, err.code);
        res.status(500).json({ error: `Serveri viga: ${err.message}` });
    }
});

// Delete a blocked time by id
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ error: "Puudub blokeeringu ID" });
    }

    try {
        const docRef = db.collection("blockedTimes").doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Blokeeringut ei leitud" });
        }

        await docRef.delete();
        res.json({ success: true, message: "Blokeering edukalt eemaldatud" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Ei õnnestunud blokeeringut eemaldada" });
    }
});

export default router;
