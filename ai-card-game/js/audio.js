// Audio System for Sound Effects and Music

class AudioSystem {
    constructor() {
        this.masterVolume = 0.7;
        this.sfxVolume = 0.8;
        this.musicVolume = 0.5;
        this.enabled = true;
        
        // Create audio context for synthesized sounds
        this.audioContext = null;
        
        // Initialize on user interaction
        this.initOnInteraction();
    }

    // Initialize audio context on first user interaction
    initOnInteraction() {
        const initAudio = () => {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            document.removeEventListener('click', initAudio);
            document.removeEventListener('keydown', initAudio);
        };
        
        document.addEventListener('click', initAudio);
        document.addEventListener('keydown', initAudio);
    }

    // Play a sound effect using Web Audio API
    playSFX(type) {
        if (!this.enabled || !this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        const now = this.audioContext.currentTime;
        const volume = this.masterVolume * this.sfxVolume;

        switch (type) {
            case 'cardPlay':
                // Bright ascending sound
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(440, now);
                oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.1);
                gainNode.gain.setValueAtTime(volume, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                oscillator.start(now);
                oscillator.stop(now + 0.3);
                break;

            case 'cardAttack':
                // Sharp attack sound
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(200, now);
                oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.15);
                gainNode.gain.setValueAtTime(volume * 0.8, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
                oscillator.start(now);
                oscillator.stop(now + 0.2);
                break;

            case 'damage':
                // Low damage thud
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(150, now);
                oscillator.frequency.exponentialRampToValueAtTime(80, now + 0.2);
                gainNode.gain.setValueAtTime(volume * 0.6, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                oscillator.start(now);
                oscillator.stop(now + 0.3);
                break;

            case 'spell':
                // Magical spell sound
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(600, now);
                oscillator.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
                oscillator.frequency.exponentialRampToValueAtTime(800, now + 0.4);
                gainNode.gain.setValueAtTime(volume * 0.5, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
                oscillator.start(now);
                oscillator.stop(now + 0.5);
                break;

            case 'turnStart':
                // Turn start chime
                oscillator.type = 'triangle';
                oscillator.frequency.setValueAtTime(523, now);
                oscillator.frequency.setValueAtTime(659, now + 0.1);
                oscillator.frequency.setValueAtTime(784, now + 0.2);
                gainNode.gain.setValueAtTime(volume * 0.4, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
                oscillator.start(now);
                oscillator.stop(now + 0.6);
                break;

            case 'victory':
                // Victory fanfare
                this.playNote(523, now, volume);
                this.playNote(659, now + 0.15, volume);
                this.playNote(784, now + 0.3, volume);
                this.playNote(1046, now + 0.45, volume);
                break;

            case 'defeat':
                // Defeat sound
                this.playNote(392, now, volume * 0.8);
                this.playNote(349, now + 0.3, volume * 0.8);
                this.playNote(311, now + 0.6, volume * 0.8);
                this.playNote(261, now + 0.9, volume * 0.8);
                break;

            case 'hover':
                // Subtle hover sound
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(800, now);
                gainNode.gain.setValueAtTime(volume * 0.1, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
                oscillator.start(now);
                oscillator.stop(now + 0.05);
                break;

            case 'click':
                // Click sound
                oscillator.type = 'triangle';
                oscillator.frequency.setValueAtTime(600, now);
                gainNode.gain.setValueAtTime(volume * 0.3, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                oscillator.start(now);
                oscillator.stop(now + 0.1);
                break;

            default:
                break;
        }
    }

    // Helper to play individual notes
    playNote(frequency, time, volume) {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, time);
        gainNode.gain.setValueAtTime(volume, time);
        gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.4);
        
        oscillator.start(time);
        oscillator.stop(time + 0.4);
    }

    // Set volumes
    setMasterVolume(value) {
        this.masterVolume = value / 100;
    }

    setSFXVolume(value) {
        this.sfxVolume = value / 100;
    }

    setMusicVolume(value) {
        this.musicVolume = value / 100;
    }

    // Toggle audio on/off
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

// Global audio instance
const audioSystem = new AudioSystem();
