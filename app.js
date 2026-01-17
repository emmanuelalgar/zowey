// Timer state
let timerInterval = null;
let totalSeconds = 0;
let remainingSeconds = 0;
let isPaused = false;
let isRunning = false;

// DOM elements
const hoursInput = document.getElementById('hours');
const minutesInput = document.getElementById('minutes');
const secondsInput = document.getElementById('seconds');
const timeValue = document.getElementById('timeValue');
const timerStatus = document.getElementById('timerStatus');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const ledIndicator = document.getElementById('ledIndicator');
const ledText = document.getElementById('ledText');
const notificationsContainer = document.getElementById('notifications');
const alarmModal = document.getElementById('alarmModal');
const dismissAlarmBtn = document.getElementById('dismissAlarmBtn');

// WebSocket connection (for hardware communication)
let ws = null;

// Initialize WebSocket connection
function initWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    
    try {
        ws = new WebSocket(wsUrl);
        
        ws.onopen = () => {
            console.log('Connected to server');
            updateLEDStatus('Ready', false);
        };
        
        ws.onerror = (error) => {
            console.log('WebSocket error (hardware may not be connected):', error);
            // Continue without hardware connection
        };
        
        ws.onclose = () => {
            console.log('WebSocket connection closed');
        };
        
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            console.log('Message from server:', data);
        };
    } catch (error) {
        console.log('WebSocket not available, using HTTP fallback');
    }
}

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// Format time as HH:MM:SS
function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Update timer display
function updateDisplay() {
    timeValue.textContent = formatTime(remainingSeconds);
}

// Send command to hardware via WebSocket or HTTP
function sendHardwareCommand(command, data = {}) {
    const message = JSON.stringify({ command, ...data });
    
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(message);
    } else {
        // Fallback to HTTP if WebSocket is not available
        fetch('/api/hardware', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: message
        }).catch(err => {
            console.log('Hardware not available:', err);
        });
    }
}

// Update LED status
function updateLEDStatus(message, active) {
    ledText.textContent = `LED Status: ${message}`;
    if (active) {
        ledIndicator.classList.add('active');
    } else {
        ledIndicator.classList.remove('active');
    }
}

// Show browser notification
function showBrowserNotification() {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Medicine Time! 💊', {
            body: 'Please take your medicine now!',
            icon: '💊',
            badge: '💊',
            tag: 'medicine-reminder',
            requireInteraction: true
        });
    }
}

// Add notification to the list
function addNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    const time = new Date().toLocaleTimeString();
    notification.innerHTML = `
        <div><strong>${message}</strong></div>
        <div class="notification-time">${time}</div>
    `;
    notificationsContainer.insertBefore(notification, notificationsContainer.firstChild);
    
    // Keep only last 5 notifications
    while (notificationsContainer.children.length > 5) {
        notificationsContainer.removeChild(notificationsContainer.lastChild);
    }
}

// Show alarm modal
function showAlarmModal() {
    alarmModal.classList.add('show');
    showBrowserNotification();
    
    // Trigger hardware alarm and LED
    sendHardwareCommand('alarm', { state: 'on' });
    sendHardwareCommand('led', { 
        message: 'please take your medicine now',
        state: 'on' 
    });
    
    updateLEDStatus('Medicine Time!', true);
    addNotification('Medicine reminder activated!');
}

// Dismiss alarm
function dismissAlarm() {
    alarmModal.classList.remove('show');
    
    // Turn off hardware alarm and LED
    sendHardwareCommand('alarm', { state: 'off' });
    sendHardwareCommand('led', { 
        message: '',
        state: 'off' 
    });
    
    updateLEDStatus('Ready', false);
    addNotification('Alarm dismissed');
}

// Start timer
function startTimer() {
    if (!isRunning) {
        // Get time from inputs if starting fresh
        if (remainingSeconds === 0) {
            const h = parseInt(hoursInput.value) || 0;
            const m = parseInt(minutesInput.value) || 0;
            const s = parseInt(secondsInput.value) || 0;
            remainingSeconds = h * 3600 + m * 60 + s;
            
            if (remainingSeconds === 0) {
                alert('Please set a timer value first!');
                return;
            }
            
            totalSeconds = remainingSeconds;
        }
        
        isRunning = true;
        isPaused = false;
        
        timerInterval = setInterval(() => {
            remainingSeconds--;
            updateDisplay();
            
            if (remainingSeconds <= 0) {
                clearInterval(timerInterval);
                remainingSeconds = 0;
                isRunning = false;
                isPaused = false;
                
                // Timer completed
                showAlarmModal();
                updateDisplay();
                timerStatus.textContent = 'Timer Completed!';
                
                // Reset button states
                startBtn.disabled = false;
                pauseBtn.disabled = true;
                resetBtn.disabled = false;
            }
        }, 1000);
        
        timerStatus.textContent = 'Timer Running...';
        updateLEDStatus('Timer Active', false);
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        resetBtn.disabled = false;
        addNotification(`Timer started for ${formatTime(totalSeconds)}`);
    }
}

// Pause timer
function pauseTimer() {
    if (isRunning) {
        clearInterval(timerInterval);
        isRunning = false;
        isPaused = true;
        timerStatus.textContent = 'Timer Paused';
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        addNotification('Timer paused');
    }
}

// Reset timer
function resetTimer() {
    clearInterval(timerInterval);
    remainingSeconds = 0;
    totalSeconds = 0;
    isRunning = false;
    isPaused = false;
    
    hoursInput.value = 0;
    minutesInput.value = 0;
    secondsInput.value = 0;
    
    updateDisplay();
    timerStatus.textContent = 'Timer Not Set';
    updateLEDStatus('Ready', false);
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    resetBtn.disabled = false;
    
    // Dismiss any active alarm
    if (alarmModal.classList.contains('show')) {
        dismissAlarm();
    }
    
    addNotification('Timer reset');
}

// Event listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);
dismissAlarmBtn.addEventListener('click', dismissAlarm);

// Prevent negative values in inputs
[hoursInput, minutesInput, secondsInput].forEach(input => {
    input.addEventListener('input', (e) => {
        if (parseInt(e.target.value) < 0) {
            e.target.value = 0;
        }
    });
    
    input.addEventListener('change', (e) => {
        const val = parseInt(e.target.value);
        if (isNaN(val) || val < 0) {
            e.target.value = 0;
        }
    });
});

// Initialize
updateDisplay();
initWebSocket();

