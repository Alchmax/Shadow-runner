/**
 * UI Class
 * Handles menu transitions, level grid generation, and HUD updates.
 */
class UI {
    constructor() {
        this.screens = {
            main: document.getElementById('menu-main'),
            levels: document.getElementById('menu-levels'),
            instructions: document.getElementById('menu-instructions'),
            hud: document.getElementById('hud'),
            overlay: document.getElementById('overlay')
        };

        this.levelGrid = document.getElementById('level-grid');
        this.init();
    }

    /**
     * init()
     * Setup initial state and dynamic elements.
     */
    init() {
        this.generateLevelGrid(15); // Create 15 level buttons
    }

    /**
     * showScreen(screenKey)
     * screenKey: 'menu-main', 'menu-levels', 'hud', etc.
     */
    showScreen(screenId) {
        // 1. Hide all screens
        const allScreens = document.querySelectorAll('.screen, #hud');
        allScreens.forEach(s => s.classList.add('hidden'));

        // 2. Show the target screen
        const target = document.getElementById(screenId);
        if (target) {
            target.classList.remove('hidden');
        }

        // 3. Special case: If returning to main menu, ensure overlay is gone
        if (screenId === 'menu-main') {
            this.screens.overlay.classList.add('hidden');
        }
    }

    /**
     * generateLevelGrid(count)
     * Creates buttons for level selection dynamically.
     */
    generateLevelGrid(count) {
        if (!this.levelGrid) return;

        this.levelGrid.innerHTML = ''; // Clear existing

        for (let i = 1; i <= count; i++) {
            const btn = document.createElement('button');
            btn.className = 'level-btn';
            btn.innerHTML = `<span>${i}</span>`;

            // On click, tell the game engine to start this specific level
            btn.onclick = () => {
                game.startLevel(i);
            };

            this.levelGrid.appendChild(btn);
        }
    }

    /**
     * updateHUD(level, score)
     * Updates the text visible during gameplay.
     */
    updateHUD(level, score, progress) {
        const levelDisplay = document.getElementById('level-display');
        if (levelDisplay) {
            levelDisplay.innerHTML = `
            <div>SECTOR: ${level}</div>
            <div style="font-size: 0.8rem; color: #fff;">SCORE: ${Math.floor(score)}</div>
            <div class="progress-container">
                <div class="progress-bar" style="width: ${progress}%"></div>
            </div>
        `;
        }
    }

    /**
     * showOverlay(title, message, showRestart = false)
     * Configures the Pause/Game Over screen.
     */
    showOverlay(title, message, showRestart = false) {
        const titleEl = document.getElementById('overlay-title');
        const msgEl = document.getElementById('overlay-msg');
        const restartBtn = document.getElementById('btn-restart');
        const resumeBtn = document.getElementById('btn-resume');

        titleEl.innerText = title;
        msgEl.innerText = message;

        // Toggle buttons based on whether we paused or died
        if (showRestart) {
            restartBtn.classList.remove('hidden');
            resumeBtn.classList.add('hidden');
        } else {
            restartBtn.classList.add('hidden');
            resumeBtn.classList.remove('hidden');
        }

        this.screens.overlay.classList.remove('hidden');
    }
}

// Global instance
const ui = new UI();