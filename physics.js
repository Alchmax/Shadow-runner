/**
 * PhysicsEngine Class
 * Manages the Matter.js world, gravity, and collision filtering.
 */
class PhysicsEngine {
    constructor() {
        // 1. Create the engine
        this.engine = Matter.Engine.create();
        
        // 2. Reference the world
        this.world = this.engine.world;

        // 3. Configure Global Gravity
        // Increased for a snappier, less "floaty" platformer feel
        this.world.gravity.y = 1.6;
        this.world.gravity.x = 0;

        /**
         * Collision Categories (Bitmask)
         * Used to define what can collide with what.
         */
        this.categories = {
            DEFAULT: 0x0001,
            PLAYER:  0x0002,
            SHADOW:  0x0004,
            GROUND:  0x0008,
            OBSTACLE: 0x0010
        };

        // Initialize empty array for cleanup tracking
        this.temporaryBodies = [];
    }

    /**
     * update()
     * Advances the physics simulation by one frame (fixed at 60fps).
     */
    update() {
        // delta is 1000ms / 60fps
        Matter.Engine.update(this.engine, 16.666);
    }

    /**
     * addBody(body)
     * Helper to add a physical body to the world.
     */
    addBody(body) {
        Matter.World.add(this.world, body);
    }

    /**
     * removeBody(body)
     * Helper to safely remove a body from the simulation.
     */
    removeBody(body) {
        Matter.World.remove(this.world, body);
    }

    /**
     * clear()
     * Wipes the world clean for level transitions or restarts.
     */
    clear() {
        // Remove all bodies, constraints, and composites
        Matter.World.clear(this.world, false);
        // Reset the engine state
        Matter.Engine.clear(this.engine);
        
        // Reset gravity just in case it was modified
        this.world.gravity.y = 1.6;
    }

    /**
     * createBounds(width, height)
     * Creates invisible walls to keep players from flying off-screen.
     */
    createBounds(w, h) {
        const thickness = 100;
        const options = { 
            isStatic: true, 
            collisionFilter: { category: this.categories.GROUND } 
        };

        const walls = [
            // Left Wall
            Matter.Bodies.rectangle(-thickness/2, h/2, thickness, h * 2, options),
            // Right Wall
            Matter.Bodies.rectangle(w + thickness/2, h/2, thickness, h * 2, options),
            // Top Wall (Ceiling)
            Matter.Bodies.rectangle(w/2, -thickness/2, w * 2, thickness, options)
        ];

        this.addBody(walls);
    }
}

// Global instance to be used by all other scripts
const physics = new PhysicsEngine();