const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Serve static files
app.use(express.static(path.join(__dirname)));

// Parse JSON bodies
app.use(express.json());

// Store connected hardware clients
const hardwareClients = new Set();

// WebSocket connection handling
wss.on('connection', (ws, req) => {
    console.log('New WebSocket connection');
    
    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            console.log('Received:', data);
            
            // If it's a hardware client registration
            if (data.type === 'hardware') {
                hardwareClients.add(ws);
                ws.isHardware = true;
                console.log('Hardware client registered');
                return;
            }
            
            // Forward command to hardware clients
            if (data.command) {
                hardwareClients.forEach((client) => {
                    if (client !== ws && client.isHardware && client.readyState === WebSocket.OPEN) {
                        client.send(JSON.stringify(data));
                        console.log('Forwarded to hardware:', data);
                    }
                });
                
                // Also broadcast to all web clients
                wss.clients.forEach((client) => {
                    if (client !== ws && !client.isHardware && client.readyState === WebSocket.OPEN) {
                        client.send(JSON.stringify(data));
                    }
                });
            }
        } catch (error) {
            console.error('Error parsing message:', error);
        }
    });
    
    ws.on('close', () => {
        if (ws.isHardware) {
            hardwareClients.delete(ws);
            console.log('Hardware client disconnected');
        }
    });
    
    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
    });
});

// HTTP API endpoint for hardware commands (fallback)
app.post('/api/hardware', (req, res) => {
    const data = req.body;
    console.log('Hardware command via HTTP:', data);
    
    // Forward to hardware clients via WebSocket
    hardwareClients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
    
    res.json({ status: 'sent', data });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        hardwareClients: hardwareClients.size,
        totalClients: wss.clients.size
    });
});

// Serve index.html for root path
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Medicine Reminder Server running on http://localhost:${PORT}`);
    console.log(`📡 WebSocket server ready for hardware connections`);
    console.log(`💊 Open http://localhost:${PORT} in your browser`);
}).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use.`);
        console.error(`   Please stop the other process or use a different port.`);
        console.error(`   To use a different port: PORT=3001 npm start`);
        process.exit(1);
    } else {
        console.error('Server error:', err);
        process.exit(1);
    }
});

