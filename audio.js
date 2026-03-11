class AudioManager {
    constructor() {
        this.sounds = {
            jump: new Audio('assets/sounds/jump.wav'),
            hit: new Audio('assets/sounds/hit.wav'),
            death: new Audio('assets/sounds/death.wav'),
            win: new Audio('assets/sounds/win.wav') // <--- ADD THIS
        };

        // Adjust volumes so they aren't too loud
        this.sounds.jump.volume = 0.3;
        this.sounds.hit.volume = 0.5;
        this.sounds.death.volume = 0.6;
        this.sounds.win.volume = 0.7;
    }

    play(name) {
        const sound = this.sounds[name];
        if (sound) {
            // Reset to start so it can play again immediately
            sound.currentTime = 0;
            sound.play().catch(e => console.warn("Audio blocked by browser. Click the screen once!"));
        }
    }
}

const audio = new AudioManager();