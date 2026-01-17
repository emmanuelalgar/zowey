# How to Connect Your Robotics Hardware to the Web App

## Connection Flow

```
Web Browser → Node.js Server (WebSocket) → Your Robotics Hardware
```

## Step-by-Step Connection Guide

### 1. Start the Web Server

First, make sure your web server is running:
```bash
npm start
# or
npm run dev
```

The server will be available at `http://localhost:3000` and WebSocket at `ws://localhost:3000`

### 2. Install Python Dependencies (if using Python)

If you're using the Python example:
```bash
pip install websocket-client
```

### 3. Connect Your Robotics Hardware

You have two options:

#### Option A: Use the Python Example (Recommended)

1. **Modify `hardware-example.py`** with your specific hardware code
2. **Run the script** on your robotics device:
   ```bash
   python hardware-example.py
   ```

#### Option B: Create Your Own Hardware Client

Create a script that:
1. Connects to `ws://localhost:3000` (or your server IP if on different device)
2. Sends registration: `{"type": "hardware"}`
3. Listens for commands and controls your hardware

### 4. Hardware Integration Examples

#### For Raspberry Pi with GPIO:

```python
import RPi.GPIO as GPIO

# Setup
ALARM_PIN = 18  # Buzzer pin
LED_PIN = 23    # LED pin
GPIO.setmode(GPIO.BCM)
GPIO.setup(ALARM_PIN, GPIO.OUT)
GPIO.setup(LED_PIN, GPIO.OUT)

def control_alarm(state):
    GPIO.output(ALARM_PIN, GPIO.HIGH if state == 'on' else GPIO.LOW)

def control_led(message, state):
    if state == 'on':
        # Display message on LED/LCD
        print(f"LED: {message}")
        GPIO.output(LED_PIN, GPIO.HIGH)
    else:
        GPIO.output(LED_PIN, GPIO.LOW)
```

#### For Arduino with Serial:

Use a Python script that communicates via serial:
```python
import serial

arduino = serial.Serial('COM3', 9600)  # Adjust port

def control_alarm(state):
    arduino.write(b'ALARM_ON\n' if state == 'on' else b'ALARM_OFF\n')

def control_led(message, state):
    if state == 'on':
        arduino.write(f'LED:{message}\n'.encode())
    else:
        arduino.write(b'LED_OFF\n')
```

## Commands Your Hardware Will Receive

When the timer completes, your hardware will receive these commands:

### Alarm Command
```json
{
  "command": "alarm",
  "state": "on"  // or "off" when dismissed
}
```

### LED Command
```json
{
  "command": "led",
  "message": "please take your medicine now",
  "state": "on"  // or "off" when dismissed
}
```

## Testing the Connection

1. **Start the web server**
2. **Run your hardware client script**
3. **Open `http://localhost:3000` in browser**
4. **Set a short timer** (e.g., 10 seconds)
5. **When timer completes**, you should see:
   - Browser notification
   - Alarm modal popup
   - Your hardware alarm triggers
   - LED displays the message

## Troubleshooting

### If hardware doesn't receive commands:

1. **Check WebSocket connection**:
   - Look for "Hardware client registered" in server console
   - Check your hardware script is connecting

2. **Check network**:
   - If hardware is on different device, use server's IP address:
     ```python
     ws_url = "ws://192.168.1.100:3000"  # Replace with your server IP
     ```

3. **Check server console**:
   - You should see "Forwarded to hardware" messages when timer completes

4. **Test with HTTP fallback**:
   ```bash
   curl -X POST http://localhost:3000/api/hardware \
     -H "Content-Type: application/json" \
     -d '{"command":"alarm","state":"on"}'
   ```

## Connection on Different Devices

If your robotics hardware is on a different computer/device:

1. **Find your server's IP address**:
   - Windows: `ipconfig`
   - Linux/Mac: `ifconfig` or `ip addr`

2. **Update WebSocket URL in hardware script**:
   ```python
   ws_url = "ws://192.168.1.100:3000"  # Use your server's IP
   ```

3. **Make sure firewall allows port 3000**

