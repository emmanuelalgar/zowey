"""
Arduino Bridge Script for Medicine Reminder
Connects Arduino Uno to Web Server via WebSocket
Hardware: Arduino Uno + Active Buzzer + I2C LCD

Install required packages:
pip install websocket-client pyserial
"""

import serial
import websocket
import json
import sys
import time

# Arduino serial connection settings
# Windows: COM3, COM4, etc. (check Device Manager)
# Mac/Linux: /dev/ttyUSB0 or /dev/ttyACM0
ARDUINO_PORT = 'COM3'  # CHANGE THIS to your Arduino's port!
BAUD_RATE = 9600

# WebSocket server URL
# Use 'localhost' if web server is on same computer
# Use IP address if web server is on different computer
WS_URL = "ws://localhost:3000"

# Global variables
arduino = None
ws = None
is_connected = False

def connect_arduino():
    """Connect to Arduino via serial"""
    global arduino
    try:
        arduino = serial.Serial(ARDUINO_PORT, BAUD_RATE, timeout=1)
        time.sleep(2)  # Wait for Arduino to initialize
        print(f"✅ Connected to Arduino on {ARDUINO_PORT}")
        return True
    except serial.SerialException as e:
        print(f"❌ Error connecting to Arduino: {e}")
        print(f"   Make sure Arduino is connected and port {ARDUINO_PORT} is correct")
        print("   Windows: Check Device Manager for COM port")
        print("   Mac/Linux: Usually /dev/ttyUSB0 or /dev/ttyACM0")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False

def send_to_arduino(command):
    """Send command to Arduino"""
    global arduino
    if arduino and arduino.is_open:
        try:
            arduino.write((command + '\n').encode())
            print(f"📤 Sent to Arduino: {command}")
        except Exception as e:
            print(f"❌ Error sending to Arduino: {e}")

def on_ws_message(ws, message):
    """Handle messages from web server"""
    try:
        data = json.loads(message)
        command = data.get('command')
        
        print(f"📥 Received from server: {data}")
        
        # Handle alarm command
        if command == 'alarm':
            state = data.get('state', 'off')
            if state == 'on':
                send_to_arduino('ALARM_ON')
                print("🔔 Alarm activated on Arduino")
            else:
                send_to_arduino('ALARM_OFF')
                print("🔕 Alarm deactivated")
        
        # Handle LED/LCD display command
        elif command == 'led':
            state = data.get('state', 'off')
            if state == 'on':
                message_text = data.get('message', 'please take your medicine now')
                send_to_arduino(f'LED:{message_text}')
                print(f"📺 Displaying on LCD: {message_text}")
            else:
                send_to_arduino('LED_OFF')
                print("📺 LCD cleared")
                
    except json.JSONDecodeError:
        print(f"❌ Error parsing JSON: {message}")
    except Exception as e:
        print(f"❌ Error handling message: {e}")

def on_ws_error(ws, error):
    """Handle WebSocket errors"""
    print(f"❌ WebSocket error: {error}")

def on_ws_close(ws, close_status_code, close_msg):
    """Handle WebSocket close"""
    global is_connected
    is_connected = False
    print("🔌 WebSocket connection closed")
    print("   Attempting to reconnect in 5 seconds...")
    time.sleep(5)
    connect_websocket()

def on_ws_open(ws):
    """Handle WebSocket open"""
    global is_connected
    is_connected = True
    # Register as hardware client
    ws.send(json.dumps({"type": "hardware"}))
    print("✅ Connected to web server!")
    print("🎉 System ready! Set a timer in the web browser.")

def connect_websocket():
    """Connect to WebSocket server"""
    global ws
    try:
        print(f"🔗 Connecting to web server: {WS_URL}")
        ws = websocket.WebSocketApp(
            WS_URL,
            on_open=on_ws_open,
            on_message=on_ws_message,
            on_error=on_ws_error,
            on_close=on_ws_close
        )
        ws.run_forever()
    except KeyboardInterrupt:
        print("\n👋 Shutting down...")
        cleanup()
    except Exception as e:
        print(f"❌ WebSocket connection error: {e}")
        print("   Make sure web server is running: npm run dev")

def cleanup():
    """Clean up connections"""
    global arduino, ws
    if arduino and arduino.is_open:
        arduino.close()
        print("🔌 Arduino disconnected")
    if ws:
        ws.close()
    sys.exit(0)

def main():
    """Main function"""
    print("=" * 50)
    print("💊 Medicine Reminder - Arduino Bridge")
    print("=" * 50)
    print()
    
    # Check command line arguments
    if len(sys.argv) > 1:
        global ARDUINO_PORT
        ARDUINO_PORT = sys.argv[1]
        print(f"Using Arduino port: {ARDUINO_PORT}")
    
    if len(sys.argv) > 2:
        global WS_URL
        WS_URL = sys.argv[2]
        print(f"Using WebSocket URL: {WS_URL}")
    
    print()
    
    # Connect to Arduino
    if not connect_arduino():
        print("\n💡 Tips:")
        print("   1. Check USB cable connection")
        print("   2. Install Arduino drivers if needed")
        print("   3. Check Arduino IDE for correct COM port")
        print("   4. Try different COM ports (COM3, COM4, etc.)")
        return
    
    # Connect to WebSocket server
    try:
        connect_websocket()
    except KeyboardInterrupt:
        cleanup()

if __name__ == "__main__":
    main()

