import "dotenv/config";
import express from "express";
import cors from "cors";
import admin from "./firebaseAdmin.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import messagesRoutes from "./routes/messagesRoutes.js";
import blockedTimesRoutes from "./routes/blockedTimesRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());
// Log incoming requests for debugging
// Request-logging removed to reduce console noise in production/dev
app.use((req, res, next) => next());
app.use("/api/bookings", bookingRoutes);
app.use("/api/messages", messagesRoutes);
app.use("/api/blocked-times", blockedTimesRoutes);

// Quick test route to check mounting
app.get('/api/messages/testroute', (req, res) => {
    res.json({ ok: true, info: 'testi marsruut' });
});

app.get("/api", (req, res) => {
    res.json({ message: "Tere, see on backend!" });
});

// Debug helper to list registered routes (simple readable form)
app.get('/debug/routes', (req, res) => {
    try {
        const out = [];
        const stack = app._router && app._router.stack ? app._router.stack : [];
        stack.forEach(layer => {
            if (layer.route && layer.route.path) {
                const methods = Object.keys(layer.route.methods).map(m => m.toUpperCase()).join(',');
                out.push(`${methods} ${layer.route.path}`);
            } else if (layer.name === 'router' && layer.regexp) {
                out.push(`MOUNT ${String(layer.regexp)}`);
            }
        });
        res.json({ success: true, routes: out });
    } catch (e) {
        res.status(500).json({ success: false, error: String(e) });
    }
});

app.post("/verify", async (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: "Puudub token" });

    try {
        const decoded = await admin.auth().verifyIdToken(token);
        // decoded contains uid, email, etc.
        res.json({ success: true, uid: decoded.uid, decoded });
    } catch (error) {
        console.error("Token verification failed:", error);
        res.status(401).json({ success: false, error: "Kehtetu või aegunud token" });
    }
});

const PORT = 5050;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    // Debug: list mounted routes
    try {
        const routes = (app._router?.stack ?? [])
            .filter(r => r.route || r.name === 'router')
            .map((r) => {
                if (r.route && r.route.path) return Object.keys(r.route.methods).map(m => `${m.toUpperCase()} ${r.route.path}`).join(', ');
                if (r.name === 'router' && r.regexp) return `ROUTER ${String(r.regexp)}`;
                return String(r);
            });
        console.log('Mounted routes:', routes);
    } catch (e) {
        console.log('Could not list routes', e);
    }
});
