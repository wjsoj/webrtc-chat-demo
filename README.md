# WebRTC Text Chat Demo

A peer-to-peer text chat application built with WebRTC, featuring automatic STUN/TURN fallback.

## Features

- ✅ WebRTC P2P text messaging
- ✅ Room system (2 users per room)
- ✅ Automatic STUN/TURN fallback
- ✅ Real-time connection status display
- ✅ Detailed connection information viewer
- ✅ Pure frontend implementation (except signaling server)

## Tech Stack

- **Frontend**: Pure HTML/CSS/JavaScript
- **Signaling Server**: Node.js + WebSocket (ws)
- **STUN/TURN**: stun.wjsphy.top:3478

## Local Development

### Install Dependencies

```bash
bun install
# or
npm install
```

### Start Server

```bash
bun run start
# or
npm start
```

### Access Application

Open your browser and navigate to `http://localhost:3000`

## Usage

1. Open two browser tabs
2. Enter the **same room ID** in both tabs
3. Click "Create/Join Room"
4. Wait for connection to establish (status shows "Connected")
5. Start chatting

## Connection Types

- **LAN** - Direct connection within the same network (fastest)
- **STUN-P2P** - P2P connection assisted by STUN server
- **TURN Relay** - Relay connection for complex NAT environments

Click the ℹ️ button in the chat interface to view detailed connection information.

## Deployment

### GitHub Pages Deployment

Since GitHub Pages only supports static files, you need to deploy the signaling server separately.

**Option 1**: Use a public WebSocket signaling server
- Modify the WebSocket URL in frontend code to point to your public server

**Option 2**: Deploy to Node.js-supported platforms
- Vercel / Netlify / Railway / etc.

### Signaling Server Deployment

The signaling server can be deployed to any Node.js-supported platform:

```bash
# Install dependencies
npm install

# Start server
node server.js
```

## Project Structure

```
chat-demo/
├── server.js          # WebSocket signaling server
├── public/
│   └── index.html     # Frontend page
├── package.json
└── README.md
```

## License

MIT
