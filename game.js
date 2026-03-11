/**
 * Game Class
 * The central controller that manages the game loop, state, and collision checks.
 */
class Game {
    constructor() {
        this.score = 0;
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.isRunning = false;
        this.isPaused = false;
        this.currentLevel = 1;
        this.difficulty = 'medium';

        // Input state tracking
        this.input = { left: false, right: false, jump: false };

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.bindInput();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    /**
     * bindInput()
     * Listens for Keyboard events and updates the input state.
     */
    bindInput() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.input.left = true;
            if (e.code === 'KeyD' || e.code === 'ArrowRight') this.input.right = true;
            if (e.code === 'Space') this.input.jump = true;
            if (e.code === 'KeyP') this.togglePause();
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.input.left = false;
            if (e.code === 'KeyD' || e.code === 'ArrowRight') this.input.right = false;
            if (e.code === 'Space') this.input.jump = false;
        });
    }

    setDifficulty(mode) {
        this.difficulty = mode;
        // Visual feedback for buttons
        document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
        document.getElementById(`btn-${mode}`).classList.add('active');

        // Change Level Manager parameters
        if (mode === 'easy') { levelManager.speed = 5; levelManager.spawnInterval = 120; }
        if (mode === 'medium') { levelManager.speed = 8; levelManager.spawnInterval = 90; }
        if (mode === 'hard') { levelManager.speed = 12; levelManager.spawnInterval = 60; }
    }

    /**
     * startLevel(id)
     * Resets the world and instantiates the characters.
     */
    startLevel(id) {
        this.currentLevel = id;
        this.isRunning = true;
        this.isPaused = false;

        ui.showScreen('hud');
        ui.updateHUD(id, this.score, 0);

        physics.clear();
        levelManager.clear();

        // --- DYNAMIC DIFFICULTY SCALING ---
        // Increase speed by 1 for every level (e.g., Level 1 = 7, Level 5 = 11)
        levelManager.speed = 6 + (id * 1.2);

        // Decrease spawn interval (makes obstacles appear faster)
        // Level 1 = 90 frames, Level 5 = 70 frames, etc. (min 40)
        levelManager.spawnInterval = Math.max(40, 95 - (id * 5));

        // Increase level length (makes sectors longer as you progress)
        levelManager.levelDuration = 1500 + (id * 500);

        // Setup World
        levelManager.init(this.canvas.width, this.canvas.height);
        physics.createBounds(this.canvas.width, this.canvas.height);

        const midY = this.canvas.height / 2;
        this.player = new Player(200, midY - 20, '#00f2ff');
        this.shadow = new Shadow(200, midY + 140, '#bc13fe');

        audio.play('start');
    }

    togglePause() {
        if (!this.isRunning) return;
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            ui.showOverlay("SYSTEM PAUSED", "Simulation suspended.");
        } else {
            ui.showScreen('hud');
        }
    }

    resume() {
        this.isPaused = false;
        ui.showScreen('hud');
    }

    restartLevel() {
        this.startLevel(this.currentLevel);
    }

    exitToMenu() {
        this.isRunning = false;
        ui.showScreen('menu-main');
    }

    /**
     * checkCollisions()
     * Manual detection to see if player/shadow bounds intersect obstacles.
     */
    checkCollisions() {
        if (!this.player || !this.shadow) return;

        const players = [this.player, this.shadow];
        const obstacles = levelManager.obstacles;

        for (let p of players) {
            for (let obs of obstacles) {
                // Get distance between centers
                const dist = Matter.Vector.magnitude(
                    Matter.Vector.sub(p.body.position, obs.position)
                );

                // If distance is less than the sum of radii (approx 35 pixels)
                if (dist < 35) {
                    audio.play('hit');
                    this.gameOver();
                    return;
                }
            }
        }
    }

    gameOver() {
        this.isRunning = false;
        audio.play('death');
        ui.showOverlay("CRITICAL FAILURE", "Unit destroyed. Sector simulation terminated.", true);
    }

    /**
     * update()
     * Core logic step.
     */
    update() {
        if (!this.isRunning || this.isPaused) return;
        this.score += 1;
        ui.updateHUD(this.currentLevel, this.score, levelManager.getCompletionPercentage());

        physics.update();
        levelManager.update();

        // Handle Player Movement
        if (this.input.left) this.player.move(-1);
        if (this.input.right) this.player.move(1);
        if (this.input.jump) this.player.jump();

        // Handle Shadow Mirroring
        this.shadow.updateMirror(this.input);

        this.checkCollisions();
    }



    /**
     * render()
     * Drawing step.
     */
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.isRunning) {
            levelManager.draw(this.ctx);
            this.player.draw(this.ctx);
            this.shadow.draw(this.ctx);
        }
    }
    levelComplete() {
        this.isRunning = false;
        // You can play a "Mission Accomplished" voice here
        audio.play('win'); // Or a 'win' sound if you have one
        ui.showOverlay("MISSION SUCCESS", `Sector ${this.currentLevel} cleared! Total Score: ${this.score}`, false);

        // Change the "Resume" button to "Next Level"
        const resumeBtn = document.getElementById('btn-resume');
        resumeBtn.innerText = "NEXT SECTOR";
        resumeBtn.onclick = () => {
            this.startLevel(this.currentLevel + 1);
            resumeBtn.innerText = "RESUME"; // Reset button text
            resumeBtn.onclick = () => this.resume(); // Reset button function
        };
    }
}

// Global instance
const game = new Game();

