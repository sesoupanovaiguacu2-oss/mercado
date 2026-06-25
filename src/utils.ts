// Formatting values to Brazilian Real currency
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// Plays a barcode scanner beep sound (A5 high sine wave)
export function playScanSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const audioCtx = new AudioContextClass();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(1046.50, audioCtx.currentTime); // C6 high pitch
    gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);

    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
    oscillator.stop(audioCtx.currentTime + 0.08);
  } catch (e) {
    // Silently ignore audio blockages from browser auto-play policies
  }
}

// Plays a cash register success ring (bell sound + coin sound)
export function playSuccessSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const audioCtx = new AudioContextClass();

    // First note (bell ring)
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    osc1.frequency.setValueAtTime(1200, audioCtx.currentTime);
    gain1.gain.setValueAtTime(0.04, audioCtx.currentTime);
    osc1.start();
    gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
    osc1.stop(audioCtx.currentTime + 0.35);

    // Second note (harmonic ring)
    setTimeout(() => {
      try {
        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);
        osc2.frequency.setValueAtTime(1500, audioCtx.currentTime);
        gain2.gain.setValueAtTime(0.03, audioCtx.currentTime);
        osc2.start();
        gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
        osc2.stop(audioCtx.currentTime + 0.2);
      } catch (e) {}
    }, 80);

  } catch (e) {}
}

// Plays a soft woody knock sound on item removal
export function playRemoveSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const audioCtx = new AudioContextClass();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(180, audioCtx.currentTime); // Low pitch
    gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime);

    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
    oscillator.stop(audioCtx.currentTime + 0.12);
  } catch (e) {}
}

// Plays a double rhythmic thump sound simulating walking steps/cart roll
export function playFootstepSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const audioCtx = new AudioContextClass();
    
    // Step 1
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(85, audioCtx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(30, audioCtx.currentTime + 0.14);
    gain1.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.14);
    
    osc1.start();
    osc1.stop(audioCtx.currentTime + 0.14);

    // Step 2 (delayed second heel-toe contact)
    setTimeout(() => {
      try {
        const audioCtx2 = new AudioContextClass();
        const osc2 = audioCtx2.createOscillator();
        const gain2 = audioCtx2.createGain();
        osc2.connect(gain2);
        gain2.connect(audioCtx2.destination);
        
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(75, audioCtx2.currentTime);
        osc2.frequency.exponentialRampToValueAtTime(25, audioCtx2.currentTime + 0.14);
        gain2.gain.setValueAtTime(0.03, audioCtx2.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx2.currentTime + 0.14);
        
        osc2.start();
        osc2.stop(audioCtx2.currentTime + 0.14);
      } catch (e) {}
    }, 110);
  } catch (e) {}
}

// Generate a mock barcode sequence
export function generateBarcode(): string {
  const chars = '0123456789';
  let result = '789'; // Brazil prefix
  for (let i = 0; i < 10; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}
