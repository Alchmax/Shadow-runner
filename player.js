/**
 * Player Class
 * Defines the main character, its physics body, and its drawing logic.
 */
class Player {
    constructor(x, y, color) {
        this.color = color;
        this.width = 30;
        this.height = 55;
        
        // Physics Options
        const options = {
            friction: 0.01,       // Low friction for smooth sliding
            frictionAir: 0.08,    // High air resistance to stop movement instantly when key is released
            inertia: Infinity,    // PREVENTS ROTATION: Keeps the stickman standing upright
            restitution: 0,       // No bounciness
            label: 'player',
            collisionFilter: {
                category: physics.categories.PLAYER,
                mask: physics.categories.GROUND | physics.categories.OBSTACLE 
                // Collides with ground and obstacles, but NOT the shadow
            }
        };

        // Create the physical body
        this.body = Matter.Bodies.rectangle(x, y, this.width, this.height, options);
        
        // Add to world
        physics.addBody(this.body);
    }

    /**
     * move(direction)
     * direction: -1 (left) or 1 (right)
     */
    move(dir) {
        const speed = 6;
        // Directly set velocity for precise, arcade-style movement
        Matter.Body.setVelocity(this.body, { 
            x: dir * speed, 
            y: this.body.velocity.y 
        });
    }

    /**
     * jump()
     * Applies an upward force if the player is grounded.
     */
    jump() {
        // Check if vertical velocity is near zero (meaning we are on the ground)
        if (Math.abs(this.body.velocity.y) < 0.2) {
            Matter.Body.applyForce(this.body, this.body.position, { 
                x: 0, 
                y: -0.055 
            });
            audio.play('jump');
        }
    }

    /**
     * draw(ctx)
     * Custom renderer to turn a rectangle body into a Neon Stickman.
     */
    draw(ctx) {
        const { x, y } = this.body.position;

        ctx.save();
        ctx.translate(x, y);

        // Glow Styling
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';

        // 1. Draw Head
        ctx.beginPath();
        ctx.arc(0, -22, 8, 0, Math.PI * 2);
        ctx.stroke();

        // 2. Draw Torso
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(0, 10);
        ctx.stroke();

        // 3. Draw Arms (Dynamic based on horizontal velocity)
        const armSwing = Math.sin(Date.now() * 0.01) * 10;
        ctx.beginPath();
        // Left arm
        ctx.moveTo(0, -10);
        ctx.lineTo(-12, 2 + armSwing);
        // Right arm
        ctx.moveTo(0, -10);
        ctx.lineTo(12, 2 - armSwing);
        ctx.stroke();

        // 4. Draw Legs (Walking animation based on velocity)
        const walkCycle = Math.abs(this.body.velocity.x) > 0.1 ? Math.sin(Date.now() * 0.015) * 12 : 0;
        ctx.beginPath();
        // Left Leg
        ctx.moveTo(0, 10);
        ctx.lineTo(-8 + walkCycle, 25);
        // Right Leg
        ctx.moveTo(0, 10);
        ctx.lineTo(8 - walkCycle, 25);
        ctx.stroke();

        ctx.restore();
        ctx.shadowBlur = 0; // Reset for next objects
    }
}