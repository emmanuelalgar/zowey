# How to Install LiquidCrystal_I2C Library

The red underlines in Arduino IDE mean the `LiquidCrystal_I2C` library is missing.

## Method 1: Install via Library Manager (Easiest) ✅

1. **Open Arduino IDE**
2. Go to **Sketch → Include Library → Manage Libraries...**
   - Or click **Tools → Manage Libraries...**
   - Or press `Ctrl+Shift+I` (Windows) / `Cmd+Shift+I` (Mac)

3. **In the search box**, type: `LiquidCrystal_I2C`

4. **Find the library** by **Frank de Brabander** (or **John Rickman**)
   - Should show: "LiquidCrystal_I2C - A library for I2C LCD displays"

5. Click **Install** button
   - Wait for installation to complete

6. **Close and reopen** the Arduino IDE (or restart it)

7. The red underlines should disappear! ✅

---

## Method 2: Manual Installation (If Method 1 doesn't work)

1. Download library from: https://github.com/johnrickman/LiquidCrystal_I2C
   - Click **Code → Download ZIP**

2. In Arduino IDE: **Sketch → Include Library → Add .ZIP Library...**

3. Select the downloaded ZIP file

4. Restart Arduino IDE

---

## Method 3: Alternative Library

If the above doesn't work, try this one:
- Library: "LiquidCrystal_I2C" by **Marco Schwartz**
- Or search for "New LiquidCrystal" and try that

---

## After Installation

Once installed:
- Red underlines should disappear
- You can verify by going to **Sketch → Include Library** and seeing "LiquidCrystal_I2C" in the list

**Note:** `Wire.h` is built-in, so it shouldn't have red underlines. If it does, try reinstalling Arduino IDE.

