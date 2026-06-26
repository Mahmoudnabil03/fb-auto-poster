// Generic Content Script
console.log('AQARX Extension injected.');

// Listen for messages from the dashboard website
window.addEventListener('message', (event) => {
  // We only accept messages from our React Dashboard
  if (event.origin !== 'http://localhost:5173') return;

  if (event.data.type === 'FROM_DASHBOARD') {
    console.log('Received data from dashboard:', event.data.payload);
    // Relay to background script
    chrome.runtime.sendMessage({
      type: 'SCHEDULE_POST',
      payload: event.data.payload
    });
  }
});
