// Confetti animation using canvas-confetti library loaded from CDN
export async function triggerConfetti(category: string) {
  if (typeof window === 'undefined') return;
  
  // Load canvas-confetti dynamically if not already loaded
  if (!(window as any).confetti) {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js';
    document.head.appendChild(script);
    await new Promise((resolve) => {
      script.onload = resolve;
    });
  }

  const confetti = (window as any).confetti;
  
  // Category color mapping
  const colors: Record<string, string[]> = {
    health: ['#22c55e', '#16a34a'],
    work: ['#3b82f6', '#2563eb'],
    personal: ['#a855f7', '#9333ea'],
    fitness: ['#f97316', '#ea580c'],
    mindfulness: ['#6366f1', '#4f46e5'],
    social: ['#ec4899', '#db2777'],
    finance: ['#14b8a6', '#0d9488'],
    creativity: ['#f59e0b', '#d97706'],
  };

  const categoryColors = colors[category] || ['#3b82f6', '#8b5cf6'];

  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: categoryColors,
  });
}

// Play success sound
export function playSuccessSound() {
  if (typeof window === 'undefined') return;
  
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  } catch (error) {
    console.log('Audio not supported');
  }
}
