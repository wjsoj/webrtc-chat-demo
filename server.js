const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = 3000;

// 房间存储: roomId -> Set of WebSocket clients
const rooms = new Map();

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    const filePath = path.join(__dirname, 'public', 'index.html');
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end('Error loading index.html');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(data);
    });
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  let currentRoom = null;
  let clientId = null;

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);

      switch (data.type) {
        case 'join': {
          const { roomId } = data;
          clientId = Date.now().toString();
          currentRoom = roomId;

          if (!rooms.has(roomId)) {
            rooms.set(roomId, new Set());
          }

          const room = rooms.get(roomId);
          const clientCount = room.size;

          if (clientCount >= 2) {
            ws.send(JSON.stringify({ type: 'error', message: 'Room is full (max 2 users)' }));
            return;
          }

          room.add(ws);
          console.log(`Client ${clientId} joined room ${roomId}. Total: ${room.size}`);

          if (clientCount === 0) {
            // First user = creator (offer side)
            ws.send(JSON.stringify({ type: 'role', role: 'offer' }));
          } else if (clientCount === 1) {
            // Second user = joiner (answer side)
            ws.send(JSON.stringify({ type: 'role', role: 'answer' }));
            // Notify first user that peer joined
            room.forEach(client => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({ type: 'peer-joined' }));
              }
            });
          }
          break;
        }

        case 'offer':
        case 'answer':
        case 'ice-candidate': {
          const { roomId } = data;
          if (!rooms.has(roomId)) return;

          const room = rooms.get(roomId);
          room.forEach(client => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify(data));
            }
          });
          break;
        }
      }
    } catch (e) {
      console.error('Message parse error:', e);
    }
  });

  ws.on('close', () => {
    if (currentRoom && rooms.has(currentRoom)) {
      const room = rooms.get(currentRoom);
      room.delete(ws);
      console.log(`Client ${clientId} left room ${currentRoom}. Total: ${room.size}`);

      if (room.size === 0) {
        rooms.delete(currentRoom);
      } else {
        // Notify remaining peer that peer left
        room.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ type: 'peer-left' }));
          }
        });
      }
    }
  });

  ws.on('error', (err) => {
    console.error('WebSocket error:', err);
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
