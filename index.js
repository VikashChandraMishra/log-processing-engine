const http = require('http');
const Busboy = require('busboy');

const PORT = Number(process.env.PORT) || 3000;

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(payload));
}

// TODO: Implement upload handling logic
async function handleUpload(req, res) {
    sendJson(res, 501, { error: 'Not implemented' });
}

const server = http.createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/health-check') {
        sendJson(res, 200, {
            status: 'ok',
            uptimeSeconds: Number(process.uptime().toFixed(2)),
            timestamp: new Date().toISOString(),
        });
        return;
    }

    if (req.method === 'POST' && req.url === '/upload') {
        await handleUpload(req, res);
        return;
    }

    sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});
