"""
Example Python hardware client for Medicine Reminder Timer
This script connects to the web server and handles alarm/LED commands
"""

import websocket
import json
import sys

# Replace these with your actual hardware control functions
def control_alarm(state):
    """Control the alarm hardware"""
    if state == 'on':
        print("🔔 ALARM ON - Making sound...")
        # TODO: Add your alarm hardware control code here
        # Example: GPIO.output(ALARM_PIN, GPIO.HIGH)
    else:
        print("🔔 ALARM OFF")
        # TODO: Add your alarm hardware control code here
        # Example: GPIO.output(ALARM_PIN, GPIO.LOW)

def control_led(message, state):
    """Control the LED display"""
    if state == 'on':
        print(f"🔴 LED ON - Displaying: '{message}'")
        # TODO: Add your LED display code here
        # Example: 
        # lcd.clear()
        # lcd.message(message)
    else:
        print("🔴 LED OFF - Clearing display")
        # TODO: Add your LED clear code here
        # Example: lcd.clear()

def on_message(ws, message):
    """Handle incoming WebSocket messages"""
    try:
        data = json.loads(message)
        print(f"Received command: {data}")
        
        if data.get('command') == 'alarm':
            control_alarm(data.get('state', 'off'))
        elif data.get('command') == 'led':
            control_led(
                data.get('message', ''),
                data.get('state', 'off')
            )
    except json.JSONDecodeError:
        print(f"Error parsing message: {message}")
    except Exception as e:
        print(f"Error handling message: {e}")

def on_error(ws, error):
    """Handle WebSocket errors"""
    print(f"WebSocket error: {error}")

def on_close(ws, close_status_code, close_msg):
    """Handle WebSocket close"""
    print("WebSocket connection closed")
    print("Attempting to reconnect...")
    # Auto-reconnect logic could go here

def on_open(ws):
    """Handle WebSocket open"""
    print("Connected to Medicine Reminder Server")
    # Register as hardware client
    ws.send(json.dumps({"type": "hardware"}))
    print("Registered as hardware client")

if __name__ == "__main__":
    # WebSocket server URL
    # Change localhost to the server's IP if running on different machine
    ws_url = "ws://localhost:3000"
    
    if len(sys.argv) > 1:
        ws_url = sys.argv[1]
    
    print(f"Connecting to {ws_url}...")
    
    # Create WebSocket connection
    ws = websocket.WebSocketApp(
        ws_url,
        on_open=on_open,
        on_message=on_message,
        on_error=on_error,
        on_close=on_close
    )
    
    # Keep connection alive
    ws.run_forever()

