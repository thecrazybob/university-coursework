class Cue {
    // create a cue with the given parameters
    constructor(x, y, length, width) {
        this.body = Bodies.rectangle(x, y, length, width, { isSensor: true });
        this.length = length;
        this.width = width;
        this.isStriking = false;
        this.maxPullDistance = 100;
        this.currentPullDistance = 0;
    }

    // display the cue
    display() {
        push();
        translate(this.body.position.x, this.body.position.y);
        rotate(this.body.angle);
        rectMode(CENTER);
        fill(139, 69, 19); // brown colour
        rect(0, 0, this.length, this.width);
        pop();
    }

    // init cue draw / pull back
    startStrike() {
        this.isStriking = true;
        this.currentPullDistance = 0;
    }

    // update the cue position based on the mouse state
    update(cueBall, angle) {
        if (this.isStriking) {
            // increase pull distance up to the maximum
            this.currentPullDistance = min(this.currentPullDistance + 2, this.maxPullDistance);
        }

        // calculate the cue's position based on the pull distance
        const cueDistance = (this.length / 2 + 10) + this.currentPullDistance;
        const x = cueBall.body.position.x - cueDistance * Math.cos(angle);
        const y = cueBall.body.position.y - cueDistance * Math.sin(angle);

        // set the cue's position and angle
        Body.setPosition(this.body, { x: x, y: y });
        Body.setAngle(this.body, angle + Math.PI);
    }

    // strike the cue ball
    strike(cueBall) {
        // if the cue is not being pulled back, do nothing
        if (!this.isStriking) {
            return;
        }

        // reset the cue state
        this.isStriking = false;

        // calculate the force based on how far back the cue was pulled
        const forceMagnitude = 0.0015 * this.body.mass * (this.currentPullDistance / this.maxPullDistance);
        Body.applyForce(cueBall.body, cueBall.body.position, {
            x: -forceMagnitude * Math.cos(this.body.angle),
            y: -forceMagnitude * Math.sin(this.body.angle)
        });

        this.currentPullDistance = 0;
    }
}
