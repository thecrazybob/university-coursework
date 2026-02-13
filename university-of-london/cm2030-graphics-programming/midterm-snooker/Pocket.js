class Pocket {
    // create a pocket with the given parameters
    constructor(x, y, diameter) {
        this.x = x;
        this.y = y;
        this.diameter = diameter;

        this.body = Bodies.circle(x, y, diameter / 2, { isSensor: true, label: 'Pocket' });
        World.add(world, this.body);
    }

    // display the pocket
    display() {
        if (mysteryPocketMode && blockedPockets.includes(board.pockets.indexOf(this))) {
            this.block();
        } else {
            this.unblock();
        }
        ellipse(this.x, this.y, this.diameter, this.diameter);
    }

    block() {
        // blocked pocket: red colour
        fill(255, 0, 0);
    }

    unblock() {
        // available pocket: black colour
        fill(0);
    }
}
