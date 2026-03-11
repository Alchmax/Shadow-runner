/**
 * main.js
 * The entry point for the application.
 * Manages the RequestAnimationFrame loop.
 */

function mainLoop() {
    /**
     * 1. Update Game Logic
     * Moves players, checks collisions, and advances physics.
     */
    game.update();

    /**
     * 2. Render Graphics
     * Clears the canvas and draws the new positions of all entities.
     */
    game.render();

    /**
     * 3. Schedule Next Frame
     * Browser-native method to run the loop at 60 frames per second.
     */
    requestAnimationFrame(mainLoop);
}

/**
 * INITIALIZATION
 */

// Set the default difficulty to 'medium' on startup
// This ensures the levelManager has a speed value before the first level starts.
game.setDifficulty('medium');

// Start the loop
mainLoop();

console.log("Shadow Clone Runner: Core Systems Initialized.");