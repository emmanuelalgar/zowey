/*
 * Medicine Reminder - Arduino Code
 * Hardware:
 * - Active Buzzer Module
 * - I2C 16x2 LCD Module (1602)
 * - Arduino Uno Rev3
 */

#include <Wire.h>
#include <LiquidCrystal_I2C.h>

// Initialize LCD (address may vary, common: 0x27 or 0x3F)
LiquidCrystal_I2C lcd(0x27, 16, 2);  // Change 0x27 to your LCD's I2C address if different

// Buzzer pin (connect Active Buzzer to this pin)
const int BUZZER_PIN = 9;

// Medicine reminder message
const char* MEDICINE_MESSAGE = "please take your medicine now";

void setup() {
  Serial.begin(9600);
  
  // Initialize LCD
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Medicine Timer");
  lcd.setCursor(0, 1);
  lcd.print("Ready...");
  
  // Setup buzzer pin
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);
  
  delay(1000);
  lcd.clear();
  lcd.print("Waiting for");
  lcd.setCursor(0, 1);
  lcd.print("commands...");
  
  Serial.println("Arduino Medicine Reminder Ready");
}

void loop() {
  // Listen for serial commands from Python bridge
  if (Serial.available() > 0) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    
    Serial.print("Received: ");
    Serial.println(command);
    
    // Handle alarm commands
    if (command == "ALARM_ON") {
      digitalWrite(BUZZER_PIN, HIGH);  // Turn on buzzer
      Serial.println("Buzzer ON");
    }
    else if (command == "ALARM_OFF") {
      digitalWrite(BUZZER_PIN, LOW);   // Turn off buzzer
      Serial.println("Buzzer OFF");
    }
    // Handle LED/LCD display commands
    else if (command.startsWith("LED:")) {
      String message = command.substring(4);  // Extract message after "LED:"
      displayMessage(message);
      Serial.print("LCD: ");
      Serial.println(message);
    }
    else if (command == "LED_OFF") {
      clearDisplay();
      Serial.println("LCD cleared");
    }
    // Clear display command
    else if (command == "CLEAR") {
      clearDisplay();
      digitalWrite(BUZZER_PIN, LOW);
    }
  }
  
  delay(10);  // Small delay for stability
}

void displayMessage(String message) {
  lcd.clear();
  lcd.backlight();
  
  // Handle long messages by splitting across lines
  if (message.length() <= 16) {
    // Message fits on one line
    lcd.setCursor(0, 0);
    lcd.print(message);
  } else {
    // Message is longer, split across two lines
    lcd.setCursor(0, 0);
    lcd.print(message.substring(0, 16));
    lcd.setCursor(0, 1);
    // Print remaining characters (max 16 more)
    int remaining = message.length() - 16;
    if (remaining > 16) remaining = 16;
    lcd.print(message.substring(16, 16 + remaining));
  }
}

void clearDisplay() {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Waiting for");
  lcd.setCursor(0, 1);
  lcd.print("commands...");
}

