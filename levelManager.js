/**
 * LevelManager Class
 * Manages floors, obstacles, and level progression tracking.
 */
class LevelManager {
    constructor() {
        // Obstacle and Floor storage
        this.obstacles = [];
        this.floors = [];

        // Movement and Spawning settings
        this.speed = 7;
        this.spawnTimer = 0;
        this.spawnInterval = 90; // Frames between obstacle spawns

        // State tracking
        this.isActive = false;

        // --- PROGRESSION TRACKING ---
        // How many frames (distance) the player must survive to clear the level
        this.levelDuration = 2000;
        this.distanceTraveled = 0;
    }

    /**
     * init(width, height)
     * Resets progress and builds the static floors for the two lanes.
     */
    init(w, h) {
        this.isActive = true;
        this.distanceTraveled = 0; // Reset progress for the new level

        const midY = h / 2;
        const floorThickness = 20;

        // 1. Top Lane Floor (Player Lane)
        const topFloor = Matter.Bodies.rectangle(w / 2, midY + 40, w * 2, floorThickness, {
            isStatic: true,
            label: 'floor',
            collisionFilter: { category: physics.categories.GROUND }
        });

        // 2. Bottom Lane Floor (Shadow Lane)
        const bottomFloor = Matter.Bodies.rectangle(w / 2, midY + 200, w * 2, floorThickness, {
            isStatic: true,
            label: 'floor',
            collisionFilter: { category: physics.categories.GROUND }
        });

        this.floors = [topFloor, bottomFloor];

        // Add floors to the Matter.js world
        physics.addBody(this.floors);
    }

    /**
     * getCompletionPercentage()
     * Calculates how far the player is from the end of the level (0 to 100).
     */
    getCompletionPercentage() {
        if (this.levelDuration === 0) return 0;
        let percent = (this.distanceTraveled / this.levelDuration) * 100;
        return Math.min(percent, 100); // Caps it at 100%
    }

    /**
     * spawnObstacle()
     * Generates a red hazard in a random lane.
     */
    spawnObstacle() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const midY = h / 2;
        const isTopLane = Math.random() > 0.5;
        const spawnY = isTopLane ? midY - 5 : midY + 155;

        // Randomize size slightly for more difficulty (between 30px and 60px)
        const size = 30 + (Math.random() * 30);

        const obstacle = Matter.Bodies.rectangle(w + 100, spawnY, size, size, {
            isStatic: true,
            isSensor: true,
            label: 'obstacle',
            collisionFilter: { category: physics.categories.OBSTACLE }
        });

        this.obstacles.push(obstacle);
        physics.addBody(obstacle);
    }

    /**
     * update()
     * Handles movement, spawning, and win-condition checks.
     */
    update() {
        if (!this.isActive) return;

        // 1. Progress the level distance
        this.distanceTraveled++;

        // 2. Check for Level Complete
        if (this.distanceTraveled >= this.levelDuration) {
            this.isActive = false; // Stop spawning and moving
            game.levelComplete(); // Trigger win logic in game.js
            return;
        }

        // 3. Handle Obstacle Spawning Timer
        this.spawnTimer++;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnObstacle();
            this.spawnTimer = 0;
        }

        // 4. Move Obstacles and Clean Up
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obs = this.obstacles[i];

            // Move from right to left based on current speed
            Matter.Body.setPosition(obs, {
                x: obs.position.x - this.speed,
                y: obs.position.y
            });

            // Remove if it's far off-screen to the left
            if (obs.position.x < -100) {
                physics.removeBody(obs);
                this.obstacles.splice(i, 1);
            }
        }
    }

    /**
     * draw(ctx)
     * Renders the visual representation of the environment.
     */
    draw(ctx) {
        // Draw the floor lines with a neon glow
        ctx.strokeStyle = 'rgba(0, 242, 255, 0.4)';
        ctx.lineWidth = 3;

        this.floors.forEach(floor => {
            const { y } = floor.position;
            ctx.beginPath();
            ctx.moveTo(0, y - 10);
            ctx.lineTo(window.innerWidth, y - 10);
            ctx.stroke();
        });

        // Draw the obstacles with a red danger glow
        ctx.save();
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff003c';
        ctx.fillStyle = '#ff003c';

        this.obstacles.forEach(obs => {
            const { x, y } = obs.position;
            ctx.fillRect(x - 20, y - 20, 40, 40);
        });

        ctx.restore();
    }

    /**
     * clear()
     * Completely wipes the level state for restarts.
     */
    clear() {
        // Remove all obstacles from physics world
        this.obstacles.forEach(obs => physics.removeBody(obs));
        // Remove floors from physics world
        this.floors.forEach(f => physics.removeBody(f));

        // Reset local arrays and variables
        this.obstacles = [];
        this.floors = [];
        this.isActive = false;
        this.spawnTimer = 0;
        this.distanceTraveled = 0;
    }
}

// Global instance to be used by game.js
const levelManager = new LevelManager();