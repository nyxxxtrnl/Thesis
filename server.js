const path = require('path');
const fs = require('fs');
const express = require('express');

const app = express();
const port = process.env.PORT || 3000;
const databasePath = path.join(__dirname, 'empath-ai-data.json');

function readDatabase() {
    try {
        return JSON.parse(fs.readFileSync(databasePath, 'utf8'));
    } catch (error) {
        return { profiles: {} };
    }
}

function writeDatabase(data) {
    fs.writeFileSync(databasePath, JSON.stringify(data, null, 2), 'utf8');
}

app.use(express.json({ limit: '5mb' }));
app.use(express.static(__dirname));

function normalizeProfile(body = {}) {
    return {
        email: String(body.email || '').trim().toLowerCase(),
        fullname: String(body.fullname || '').trim(),
        gender: String(body.gender || '').trim(),
        birthdate: String(body.birthdate || '').trim(),
        age: String(body.age || '').trim(),
        address: String(body.address || '').trim(),
        contact: String(body.contact || '').trim(),
        photo: String(body.photo || '')
    };
}

app.get('/api/profile', (req, res) => {
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!email) return res.status(400).json({ error: 'Email is required.' });

    const profile = readDatabase().profiles[email] || null;
    return res.json({ profile: profile || null });
});

app.put('/api/profile', (req, res) => {
    const profile = normalizeProfile(req.body);
    if (!profile.email) return res.status(400).json({ error: 'Email is required.' });

    const data = readDatabase();
    data.profiles[profile.email] = {
        ...profile,
        updated_at: new Date().toISOString()
    };
    writeDatabase(data);

    return res.json({ profile });
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
    console.log(`Empath-AI is running at http://localhost:${port}`);
});
