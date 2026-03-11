/**
 * Shadow Class
 * Inherits from Player.
 * The "Mirror" mechanic: When the player moves Right, the Shadow moves Left.
 */
class Shadow extends Player {
    constructor(x, y, color) {
        // Call the parent Player constructor
        super(x, y, color);

        // Update the collision filter so it's recognized as a SHADOW
        this.body.collisionFilter = {
            category: physics.categories.SHADOW,
            mask: physics.categories.GROUND | physics.categories.OBSTACLE
            // Notice: It does NOT collide with the PLAYER category
        };

        // Make the shadow slightly "ghostly" in the physics engine
        this.body.frictionAir = 0.08; 
    }

    /**
     * updateMirror(playerInput)
     * Takes the exact same input object as the player but flips the X logic.
     */
    updateMirror(input) {
        // MIRROR LOGIC:
        // If user presses D (Right), dir is -1 (Left)
        // If user presses A (Left), dir is 1 (Right)
        let dir = 0;
        if (input.left) dir = 1;
        if (input.right) dir = -1;

        if (dir !== 0) {
            this.move(dir);
        }

        // JUMP LOGIC:
        // Jumping is synchronized (not mirrored vertically)
        if (input.jump) {
            this.jump();
        }
    }

    /**
     * The draw method is inherited from Player, 
     * but we can override it if we want the shadow to look different 
     * (e.g., adding a trail or transparency).
     */
    draw(ctx) {
        // Save context to apply transparency only to the shadow
        ctx.save();
        ctx.globalAlpha = 0.8; // Makes the shadow slightly transparent
        
        // Use the draw logic defined in player.js
        super.draw(ctx);
        
        ctx.restore();
    }
}