# Medicine Reminder - STEM Student Connection Guide

## 🎓 Perfect for Students Learning Robotics and Web Development!

This guide will help you connect your robotics project to a web application.

---

## 📋 What You'll Learn

- How web apps communicate with hardware
- WebSocket technology (real-time communication)
- Connecting software and hardware together

---

## 🔧 Common Hardware Platforms

### Option 1: Arduino (Most Common for STEM)

Arduino is great for beginners! Here's how to connect:

#### Setup on Arduino:
```cpp
// Arduino Code (upload to your Arduino)
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);  // LED on pin 13 (or buzzer)
  pinMode(12, OUTPUT);  // Another pin for LED display
}

void loop() {
  if (Serial.available() > 0) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    
    if (command == "ALARM_ON") {
      digitalWrite(13, HIGH);  // Turn on alarm/buzzer
    }
    else if (command == "ALARM_OFF") {
      digitalWrite(13, LOW);
    }
    else if (command.startsWith("LED:")) {
      String message = command.substring(4);
      // Display message on LED/LCD
      // Example: if you have LCD connected
      digitalWrite(12, HIGH);
    }
    else if (command == "LED_OFF") {
      digitalWrite(12, LOW);
    }
  }
}
```

#### Python Bridge Script (runs on your computer):
```python
import serial
import websocket
import json

# Connect to Arduino
arduino = serial.Serial('COM3', 9600)  # Windows: COM3, Mac/Linux: /dev/ttyUSB0 or /dev/ttyACM0

def on_message(ws, message):
    data = json.loads(message)
    
    if data.get('command') == 'alarm':
        state = 'ON' if data.get('state') == 'on' else 'OFF'
        arduino.write(f'ALARM_{state}\n'.encode())
        print(f"🔔 Alarm {state}")
        
    elif data.get('command') == 'led':
        if data.get('state') == 'on':
            msg = data.get('message', '')
            arduino.write(f'LED:{msg}\n'.encode())
            print(f"🔴 LED: {msg}")
        else:
            arduino.write(b'LED_OFF\n')

def on_open(ws):
    ws.send(json.dumps({"type": "hardware"}))
    print("✅ Connected to web server!")

ws = websocket.WebSocketApp("ws://localhost:3000",
                            on_open=on_open,
                            on_message=on_message)
ws.run_forever()
```

**Install Python packages:**
```bash
pip install websocket-client pyserial
```

---

### Option 2: Raspberry Pi (with GPIO)

If you're using Raspberry Pi, you can run the Python code directly on the Pi:

```python
import RPi.GPIO as GPIO
import websocket
import json

# GPIO Setup
BUZZER_PIN = 18
LED_PIN = 23

GPIO.setmode(GPIO.BCM)
GPIO.setup(BUZZER_PIN, GPIO.OUT)
GPIO.setup(LED_PIN, GPIO.OUT)

def control_alarm(state):
    if state == 'on':
        GPIO.output(BUZZER_PIN, GPIO.HIGH)
        print("🔔 Alarm ON")
    else:
        GPIO.output(BUZZER_PIN, GPIO.LOW)
        print("🔔 Alarm OFF")

def control_led(message, state):
    if state == 'on':
        GPIO.output(LED_PIN, GPIO.HIGH)
        print(f"🔴 LED: {message}")
        # If you have LCD connected:
        # lcd.message(message)
    else:
        GPIO.output(LED_PIN, GPIO.LOW)
        print("🔴 LED OFF")

def on_message(ws, message):
    data = json.loads(message)
    if data.get('command') == 'alarm':
        control_alarm(data.get('state', 'off'))
    elif data.get('command') == 'led':
        control_led(data.get('message', ''), data.get('state', 'off'))

def on_open(ws):
    ws.send(json.dumps({"type": "hardware"}))
    print("✅ Connected!")

ws = websocket.WebSocketApp("ws://localhost:3000",
                            on_open=on_open,
                            on_message=on_message)
ws.run_forever()
```

**Install on Raspberry Pi:**
```bash
pip install websocket-client RPi.GPIO
```

---

### Option 3: ESP32/ESP8266 (Wi-Fi Enabled)

ESP32 can connect directly via Wi-Fi - no bridge needed!

```cpp
#include <WiFi.h>
#include <WebSocketsClient.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* ws_host = "192.168.1.100";  // Your computer's IP
const int ws_port = 3000;

WebSocketsClient webSocket;

void onWebSocketEvent(WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_CONNECTED:
      Serial.println("✅ Connected!");
      webSocket.sendTXT("{\"type\":\"hardware\"}");
      break;
      
    case WStype_TEXT:
      Serial.printf("Received: %s\n", payload);
      // Parse JSON and control hardware
      if (strstr((char*)payload, "\"command\":\"alarm\"") != NULL) {
        if (strstr((char*)payload, "\"state\":\"on\"") != NULL) {
          digitalWrite(13, HIGH);  // Turn on buzzer
        } else {
          digitalWrite(13, LOW);
        }
      }
      break;
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected!");
  
  webSocket.begin(ws_host, ws_port, "/");
  webSocket.onEvent(onWebSocketEvent);
}

void loop() {
  webSocket.loop();
}
```

---

## 🚀 Step-by-Step Connection Process

### Step 1: Start the Web Server
```bash
npm run dev
```
Your web server is now running at `http://localhost:3000`

### Step 2: Find Your Computer's IP Address

**Windows:**
```bash
ipconfig
```
Look for "IPv4 Address" (e.g., 192.168.1.100)

**Mac/Linux:**
```bash
ifconfig
# or
ip addr
```

### Step 3: Run Your Hardware Script

- **Arduino**: Upload code to Arduino, then run Python bridge script
- **Raspberry Pi**: Run Python script directly on Pi
- **ESP32**: Upload code directly to ESP32

### Step 4: Test It!

1. Open `http://localhost:3000` in your browser
2. Set a timer (try 10 seconds to test)
3. When timer completes:
   - ✅ Browser shows notification
   - ✅ Alarm should sound on hardware
   - ✅ LED should display "please take your medicine now"

---

## 🎯 Learning Points

1. **WebSocket**: Real-time two-way communication between web and hardware
2. **JSON**: Standard format for sending data between systems
3. **Serial Communication**: How computers talk to Arduino
4. **GPIO**: General Purpose Input/Output pins on Raspberry Pi
5. **Client-Server Model**: Web browser (client) ↔ Server ↔ Hardware (client)

---

## ❓ Troubleshooting for Students

**Problem: "Can't connect to server"**
- Make sure `npm run dev` is running
- Check if port 3000 is correct

**Problem: "Hardware doesn't respond"**
- Check USB cable connection (Arduino)
- Verify GPIO pin numbers are correct
- Check if your hardware script is running

**Problem: "COM port not found" (Arduino)**
- Install Arduino drivers
- Check Device Manager (Windows) to find COM port
- Update COM port number in Python script

---

## 💡 Project Ideas

Once connected, you could add:
- Multiple medicine reminders
- Medicine schedule database
- Voice alerts
- Mobile app version
- Temperature sensor to check medicine storage
- Weight sensor to verify medicine was taken

---

## 📚 Resources for Students

- **Arduino Learning**: arduino.cc/learn
- **Raspberry Pi**: raspberrypi.org/learning
- **WebSocket Tutorial**: developer.mozilla.org/en-US/docs/Web/API/WebSockets_API
- **JSON**: json.org

---

**Need help?** Share what hardware you're using and I can provide more specific code! 🎓

