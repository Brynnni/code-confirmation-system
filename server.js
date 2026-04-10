const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'confirmations.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({}));

function readConfirmations() {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
}

function writeConfirmations(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/confirmations', (req, res) => {
    const confirmations = readConfirmations();
    res.json(confirmations);
});

app.post('/api/confirmations/:code', (req, res) => {
    const { code } = req.params;
    const { confirmedData, editorEmail } = req.body;
    if (!confirmedData || !editorEmail) {
        return res.status(400).json({ error: '缺少必要字段' });
    }
    const confirmations = readConfirmations();
    confirmations[code] = {
        confirmed: true,
        confirmedData: confirmedData,
        confirmedTime: new Date().toISOString(),
        lastEditor: editorEmail
    };
    writeConfirmations(confirmations);
    res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});