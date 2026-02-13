class Ball {
    // create a ball with the given parameters
    constructor(x, y, diameter, colour) {
        this.body = Bodies.circle(x, y, diameter / 2, {
            restitution: 0.9,
            friction: 0.05,
            frictionAir: 0.012,
            render: { fillStyle: colour }
        });
        this.colour = colour;
        this.body.label = colour === 'red' ? 'redBall' : colour === 'white' ? 'cueBall' : 'colouredBall';
        this.initialPosition = { x, y };
        World.add(world, this.body);
    }

    // display the ball
    display() {
        const position = this.body.position;
        fill(this.colour);
        ellipse(position.x, position.y, BALL_DIAMETER, BALL_DIAMETER);
    }

    // reset the ball to its initial position and velocity
    reset() {
        Body.setPosition(this.body, this.initialPosition);
        Body.setVelocity(this.body, { x: 0, y: 0 });
    }

    // remove the ball from the world
    remove() {
        World.remove(world, this.body);
        Matter.World.remove(world, this.body);
    }

    // handles pocketed ball
    /*
    - red and white ball: remove from world
    - coloured ball: reset to initial position
    */
    pocketed(pocket) {
        if (this.colour === 'red' || this.colour === 'white') {
            // remove ball from world and balls array
            this.remove();
        }
        else {
            // reset coloured ball to its initial position
            this.reset();
        }
    }
}
