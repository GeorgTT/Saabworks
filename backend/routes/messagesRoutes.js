import express from "express";
import admin from "../firebaseAdmin.js";
import { sendSupportEmail } from "../services/mailer.js";

const router = express.Router();
const db = admin.firestore();
console.log('messagesRoutes module loaded');

// List messages
router.get("/", async (req, res) => {
    try {
        const snapshot = await db.collection('contactMessages').orderBy('createdAt', 'desc').get();
        const msgs = [];
        snapshot.forEach(d => msgs.push({ id: d.id, ...d.data() }));
        res.json({ success: true, messages: msgs });
    } catch (err) {
        console.error('Failed to list messages', err);
        res.status(500).json({ error: 'Ei õnnestu sõnumeid laadida' });
    }
});

// Reply to a message (store reply text and repliedAt)
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { reply } = req.body ?? {};
    if (!id) return res.status(400).json({ error: 'Puudub sõnumi ID' });
    try {
        const ref = db.collection('contactMessages').doc(id);
        const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Sõnumit ei leitud' });

        const payload = {};
        if (typeof reply === 'string') {
            payload.reply = reply;
            payload.repliedAt = admin.firestore.Timestamp.now();
        }

    if (Object.keys(payload).length === 0) return res.status(400).json({ error: 'Uuendatavaid välju ei leitud' });

        await ref.update(payload);
        const updated = (await ref.get()).data();
        res.json({ success: true, message: { id, ...updated } });
    } catch (err) {
        console.error('Failed to update message', err);
        res.status(500).json({ error: 'Ei õnnestunud sõnumit uuendada' });
    }
});

// Send e-mail reply directly to sender
router.post('/:id/mail', async (req, res) => {
    const { id } = req.params;
    const { subject, body } = req.body ?? {};

    if (!id) return res.status(400).json({ error: 'Puudub sõnumi ID' });
    if (!subject || !subject.trim()) return res.status(400).json({ error: 'E-kirja teema on kohustuslik' });
    if (!body || !body.trim()) return res.status(400).json({ error: 'E-kirja sisu on kohustuslik' });

    try {
        const ref = db.collection('contactMessages').doc(id);
        const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Sõnumit ei leitud' });
        const data = snap.data();
    if (!data?.email) return res.status(400).json({ error: 'Sõnumil puudub saatja e-posti aadress' });

        await sendSupportEmail({
            to: data.email,
            subject: subject.trim(),
            text: body,
        });

        await ref.update({
            lastEmailSubject: subject.trim(),
            lastEmailPreview: body.slice(0, 500),
            lastEmailAt: admin.firestore.Timestamp.now(),
        });

        const updated = (await ref.get()).data();
        res.json({ success: true, message: { id, ...updated } });
    } catch (err) {
        console.error('Failed to send support email', err);
        res.status(500).json({ success: false, error: 'E-kirja saatmine ebaõnnestus. Kontrolli SMTP seadeid.' });
    }
});

// Optionally delete a message
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'Puudub sõnumi ID' });
    try {
        const ref = db.collection('contactMessages').doc(id);
        const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Sõnumit ei leitud' });
        await ref.delete();
        res.json({ success: true });
    } catch (err) {
        console.error('Failed to delete message', err);
        res.status(500).json({ error: 'Ei õnnestunud sõnumit kustutada' });
    }
});

export default router;
