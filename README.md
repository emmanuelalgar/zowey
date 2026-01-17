# Medicine Reminder Timer Web Application

A beautiful web-based medicine reminder timer that integrates with robotics hardware to provide visual and audio alerts.

## Features

- ⏰ **Timer Functionality**: Set hours, minutes, and seconds for medicine reminders
- 🔔 **Browser Notifications**: Native browser notifications when timer completes
- 💊 **Alarm Modal**: Visual popup alert when it's time to take medicine
- 🔴 **LED Integration**: Display "please take your medicine now" message on LED
- 🔊 **Hardware Alarm**: Trigger alarm sound on connected robotics hardware
- 📡 **WebSocket Support**: Real-time communication with hardware
- 🎨 **Modern UI**: Beautiful, responsive design with smooth animations

## Installation

1. Install Node.js (if not already installed) from [nodejs.org](https://nodejs.org/)

2. Install dependencies:
```bash
npm install
```

## Running the Application

Start the server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

Open your browser and navigate to:
```
http://localhost:3000
```

## Hardware Integration

The application communicates with robotics hardware via WebSocket. The hardware client should:

1. Connect to the WebSocket server at `ws://localhost:3000`
2. Send a registration message: `{"type": "hardware"}`
3. Listen for commands:
   - `{"command": "alarm", "state": "on"}` - Turn alarm on/off
   - `{"command": "led", "message": "please take your medicine now", "state": "on"}` - Control LED display

### Example Hardware Client (Python)

```python
import websocket
import json

def on_message(ws, message):
    data = json.loads(message)
    if data['command'] == 'alarm':
        if data['state'] == 'on':
            # Turn on alarm
            print("Alarm ON")
        else:
            # Turn off alarm
            print("Alarm OFF")
    elif data['command'] == 'led':
        if data['state'] == 'on':
            # Display message on LED
            print(f"LED: {data['message']}")
        else:
            # Clear LED
            print("LED OFF")

ws = websocket.WebSocketApp("ws://localhost:3000",
                            on_message=on_message)
ws.send(json.dumps({"type": "hardware"}))
ws.run_forever()
```

## Usage

1. **Set Timer**: Enter hours, minutes, and seconds using the input fields
2. **Start Timer**: Click "Start Timer" to begin countdown
3. **Pause/Resume**: Click "Pause" to pause the timer, then "Start Timer" to resume
4. **Reset**: Click "Reset" to clear the timer and return to initial state
5. **Notifications**: When timer completes:
   - Browser notification appears (grant permission when prompted)
   - Alarm modal pops up on screen
   - Hardware alarm is triggered
   - LED displays "please take your medicine now"
6. **Dismiss**: Click "Dismiss" in the alarm modal to stop alerts

## Browser Permissions

The application will request notification permissions when first loaded. Click "Allow" to enable browser notifications.

## Port Configuration

The server runs on port 3000 by default. To change the port, set the `PORT` environment variable:

```bash
PORT=8080 npm start
```

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Real-time Communication**: WebSocket (ws library)
- **Notifications**: Web Notifications API

## License

MIT

