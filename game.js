// Game state
let balloonScale = 0.15;
const minScale = 0.15;
const maxScale = 1.0;
const inflateSpeed = 0.008;
let isPumping = false;
let inflateInterval = null;
let audioContext = null;

// DOM elements
const balloon = document.getElementById('balloon');
const pump = document.getElementById('pump');
const pumpHandle = document.getElementById('pump-handle');
const confettiContainer = document.getElementById('confetti-container');

// Balloon colors for variety
const balloonColors = [
    '#FF6B9D', // Pink
    '#FF6B6B', // Red
    '#4ECDC4', // Teal
    '#45B7D1', // Sky blue
    '#96CEB4', // Mint
    '#FFEAA7', // Yellow
    '#DDA0DD', // Plum
    '#98D8C8', // Seafoam
    '#F7DC6F', // Gold
    '#BB8FCE', // Lavender
];

// Initialize audio context on first user interaction
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

// Generate air pump sound
function playPumpSound() {
    if (!audioContext) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    
    // White noise-ish sound for air
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(80, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(40, audioContext.currentTime + 0.1);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, audioContext.currentTime);
    
    gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

// Generate pop sound
function playPopSound() {
    if (!audioContext) return;
    
    // Main pop
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.15);
    
    gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.15);
    
    // Add a noise burst for crispness
    const bufferSize = audioContext.sampleRate * 0.05;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
    }
    
    const noise = audioContext.createBufferSource();
    const noiseGain = audioContext.createGain();
    
    noise.buffer = buffer;
    noiseGain.gain.setValueAtTime(0.3, audioContext.currentTime);
    
    noise.connect(noiseGain);
    noiseGain.connect(audioContext.destination);
    
    noise.start(audioContext.currentTime);
}

// Inflate the balloon
function inflateBalloon() {
    if (balloonScale < maxScale) {
        balloonScale = Math.min(balloonScale + inflateSpeed, maxScale);
        balloon.style.setProperty('--scale', balloonScale);
        playPumpSound();
    }
}

// Start pumping
function startPumping() {
    initAudio();
    isPumping = true;
    pumpHandle.classList.add('pressed');
    
    // Inflate continuously while holding
    inflateBalloon();
    inflateInterval = setInterval(inflateBalloon, 50);
}

// Stop pumping
function stopPumping() {
    isPumping = false;
    pumpHandle.classList.remove('pressed');
    
    if (inflateInterval) {
        clearInterval(inflateInterval);
        inflateInterval = null;
    }
}

// Create confetti
function createConfetti(x, y) {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#FF6B9D', '#FFD93D'];
    const shapes = ['circle', 'square', 'triangle'];
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        
        const color = colors[Math.floor(Math.random() * colors.length)];
        const shape = shapes[Math.floor(Math.random() * shapes.length)];
        const size = 8 + Math.random() * 10;
        
        confetti.style.width = size + 'px';
        confetti.style.height = size + 'px';
        confetti.style.backgroundColor = color;
        confetti.style.left = (x + (Math.random() - 0.5) * 100) + 'px';
        confetti.style.top = y + 'px';
        
        // Random shapes
        if (shape === 'circle') {
            confetti.style.borderRadius = '50%';
        } else if (shape === 'triangle') {
            confetti.style.backgroundColor = 'transparent';
            confetti.style.borderLeft = (size/2) + 'px solid transparent';
            confetti.style.borderRight = (size/2) + 'px solid transparent';
            confetti.style.borderBottom = size + 'px solid ' + color;
        }
        
        // Animation with random direction
        const horizontalDrift = (Math.random() - 0.5) * 200;
        const duration = 1.8 + Math.random() * 0.4; // ~2 seconds
        const delay = Math.random() * 0.1;
        
        confetti.style.animation = `confetti-fall ${duration}s ease-out ${delay}s forwards`;
        confetti.style.setProperty('--drift', horizontalDrift + 'px');
        
        // Custom keyframes for this confetti piece
        confetti.animate([
            { 
                transform: 'translateY(0) translateX(0) rotate(0deg) scale(1)',
                opacity: 1 
            },
            { 
                transform: `translateY(${window.innerHeight}px) translateX(${horizontalDrift}px) rotate(${720 + Math.random() * 360}deg) scale(0.5)`,
                opacity: 0 
            }
        ], {
            duration: duration * 1000,
            delay: delay * 1000,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            fill: 'forwards'
        });
        
        confettiContainer.appendChild(confetti);
    }
    
    // Clean up confetti after 2 seconds
    setTimeout(() => {
        confettiContainer.innerHTML = '';
    }, 2000);
}

// Pop the balloon
function popBalloon() {
    if (balloonScale <= minScale) return; // Can't pop a tiny balloon
    
    initAudio();
    playPopSound();
    
    // Get balloon position for confetti
    const rect = balloon.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Animate pop
    balloon.classList.add('popping');
    
    // Create confetti burst
    createConfetti(centerX, centerY);
    
    // Reset balloon after confetti (2 seconds)
    setTimeout(() => {
        resetBalloon();
    }, 2000);
}

// Reset balloon to initial state
function resetBalloon() {
    balloon.classList.remove('popping');
    balloonScale = minScale;
    balloon.style.setProperty('--scale', balloonScale);
    
    // Random color for new balloon
    const newColor = balloonColors[Math.floor(Math.random() * balloonColors.length)];
    document.documentElement.style.setProperty('--balloon-color', newColor);
    
    // Fade in animation
    balloon.style.opacity = '0';
    balloon.style.transform = `scale(${minScale})`;
    
    requestAnimationFrame(() => {
        balloon.style.transition = 'opacity 0.3s ease-out';
        balloon.style.opacity = '1';
        
        setTimeout(() => {
            balloon.style.transition = 'transform 0.05s ease-out';
        }, 300);
    });
}

// Event listeners for pump (touch and mouse)
pump.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startPumping();
});

pump.addEventListener('touchend', (e) => {
    e.preventDefault();
    stopPumping();
});

pump.addEventListener('touchcancel', (e) => {
    e.preventDefault();
    stopPumping();
});

pump.addEventListener('mousedown', (e) => {
    e.preventDefault();
    startPumping();
});

document.addEventListener('mouseup', () => {
    if (isPumping) {
        stopPumping();
    }
});

// Event listeners for balloon pop (touch and click)
balloon.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!balloon.classList.contains('popping')) {
        popBalloon();
    }
});

balloon.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!balloon.classList.contains('popping')) {
        popBalloon();
    }
});

// Prevent default touch behaviors
document.addEventListener('touchmove', (e) => {
    e.preventDefault();
}, { passive: false });

// Initialize
document.documentElement.style.setProperty('--balloon-color', balloonColors[0]);
