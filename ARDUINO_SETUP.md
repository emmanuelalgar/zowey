# Arduino Setup Guide - Medicine Reminder

## 🛠️ Hardware Connections

### Components You Have:
- Arduino Uno Rev3
- Active Buzzer Module
- I2C 16x2 LCD Module (1602)
- Jumper Wires

---

## 📌 Wiring Diagram

### I2C LCD Module (16x2):
```
LCD VCC  → Arduino 5V
LCD GND  → Arduino GND
LCD SDA  → Arduino A4 (I2C Data)
LCD SCL  → Arduino A5 (I2C Clock)
```

### Active Buzzer Module:
```
Buzzer VCC → Arduino 5V (or 3.3V for quieter)
Buzzer GND → Arduino GND
Buzzer I/O → Arduino Pin 9
```

### Power:
- Connect Arduino via USB to computer (for programming and communication)
- OR use 5V 2A DC power adapter for standalone operation

---

## 🔧 Step-by-Step Setup

### Step 1: Install Arduino Libraries

1. Open Arduino IDE
2. Go to **Tools → Manage Libraries**
3. Search for **"LiquidCrystal_I2C"**
4. Install library by **Frank de Brabander** (or similar)

OR install manually:
1. Go to **Sketch → Include Library → Manage Libraries**
2. Search **"LiquidCrystal_I2C"**
3. Click Install

### Step 2: Find Your LCD I2C Address

Many LCDs use address `0x27` or `0x3F`. To find yours:

1. Upload this I2C Scanner code to Arduino:
```cpp
#include <Wire.h>

void setup() {
  Wire.begin();
  Serial.begin(9600);
  while (!Serial);
  Serial.println("\nI2C Scanner");
}

void loop() {
  byte error, address;
  int nDevices;
  Serial.println("Scanning...");
  nDevices = 0;
  
  for(address = 1; address < 127; address++ ) {
    Wire.beginTransmission(address);
    error = Wire.endTransmission();
    
    if (error == 0) {
      Serial.print("I2C device found at address 0x");
      if (address<16) Serial.print("0");
      Serial.print(address,HEX);
      Serial.println("  !");
      nDevices++;
    }
  }
  
  if (nDevices == 0)
    Serial.println("No I2C devices found\n");
  else
    Serial.println("done\n");
    
  delay(5000);
}
```

2. Open Serial Monitor (9600 baud)
3. Note the address (usually 0x27 or 0x3F)

### Step 3: Update Arduino Code

Open `arduino_medicine_reminder.ino` and change this line if needed:
```cpp
LiquidCrystal_I2C lcd(0x27, 16, 2);  // Change 0x27 to your LCD address
```

### Step 4: Upload Code to Arduino

1. Connect Arduino to computer via USB
2. Select board: **Tools → Board → Arduino Uno**
3. Select port: **Tools → Port → COM3** (or your port)
4. Click **Upload** button
5. Wait for "Done uploading" message

### Step 5: Test Arduino

Open Serial Monitor (Tools → Serial Monitor, 9600 baud) and try typing:
- `ALARM_ON` (should hear buzzer)
- `ALARM_OFF` (buzzer stops)
- `LED:Hello World` (should display on LCD)
- `LED_OFF` (LCD clears)

---

## 🐍 Python Bridge Setup

### Step 1: Install Python Packages

```bash
pip install websocket-client pyserial
```

### Step 2: Find Your Arduino Port

**Windows:**
- Open Device Manager
- Look under "Ports (COM & LPT)"
- Note the COM number (e.g., COM3, COM4)

**Mac:**
- Usually `/dev/tty.usbmodem14101` or similar
- Check in Terminal: `ls /dev/tty.*`

**Linux:**
- Usually `/dev/ttyUSB0` or `/dev/ttyACM0`
- Check: `ls /dev/tty*`

### Step 3: Update Python Script

Open `arduino_bridge.py` and change:
```python
ARDUINO_PORT = 'COM3'  # Change to your port!
```

### Step 4: Run Python Bridge

```bash
python arduino_bridge.py
```

Or specify port:
```bash
python arduino_bridge.py COM3
```

Or specify port and server URL:
```bash
python arduino_bridge.py COM3 ws://localhost:3000
```

---

## 🚀 Complete Setup Process

1. ✅ **Wire all components** (LCD + Buzzer to Arduino)
2. ✅ **Install LiquidCrystal_I2C library** in Arduino IDE
3. ✅ **Find LCD I2C address** (usually 0x27)
4. ✅ **Upload `arduino_medicine_reminder.ino`** to Arduino
5. ✅ **Test Arduino** with Serial Monitor
6. ✅ **Install Python packages**: `pip install websocket-client pyserial`
7. ✅ **Find Arduino COM port** (Windows Device Manager)
8. ✅ **Update `arduino_bridge.py`** with correct COM port
9. ✅ **Start web server**: `npm run dev`
10. ✅ **Run Python bridge**: `python arduino_bridge.py`
11. ✅ **Open browser**: `http://localhost:3000`
12. ✅ **Set timer and test!**

---

## 🎯 Testing Checklist

- [ ] Arduino code uploaded successfully
- [ ] LCD displays "Waiting for commands..."
- [ ] Buzzer can be controlled via Serial Monitor
- [ ] LCD can display messages via Serial Monitor
- [ ] Python bridge connects to Arduino
- [ ] Python bridge connects to web server
- [ ] Web server shows "Hardware client registered"
- [ ] Timer completes → Buzzer sounds
- [ ] Timer completes → LCD shows "please take your medicine now"

---

## ❓ Troubleshooting

### LCD shows nothing or garbled text:
- Check I2C address (try 0x27 and 0x3F)
- Check SDA/SCL connections (A4/A5)
- Check power connections (5V and GND)
- Potentiometer on LCD might need adjustment

### Buzzer doesn't work:
- Check pin 9 connection
- Try different pin (change BUZZER_PIN in code)
- Active buzzers need power + signal pin

### Python can't connect to Arduino:
- Check COM port in Device Manager
- Make sure Arduino IDE Serial Monitor is closed
- Try different COM port numbers
- Check USB cable connection

### Python can't connect to web server:
- Make sure `npm run dev` is running
- Check URL is correct (ws://localhost:3000)
- If server is on different computer, use IP address

---

## 💡 Tips for STEM Students

1. **Test each component separately** before connecting everything
2. **Use Serial Monitor** to debug Arduino code
3. **Check connections twice** - wiring mistakes are common!
4. **I2C addresses** can vary between LCD modules
5. **Active buzzers** make sound with just power, passive buzzers need PWM signal

---

Good luck with your project! 🎓💊

