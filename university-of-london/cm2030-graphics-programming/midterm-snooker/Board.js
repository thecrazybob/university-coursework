class Board {
    // create a snooker board with the given parameters
    constructor(width, height, colour) {
        this.width = width;
        this.height = height;
        this.colour = colour;

        // define pocket width
        this.pocketWidth = 20;

        // define cushion dimensions
        this.cushionWidth = 30;
        this.primaryCushionWidth = this.cushionWidth / 2;
        this.secondaryCushionWidth = this.cushionWidth / 2;
        this.primaryCushionColour = [139, 69, 19]; // brown colour
        this.secondaryCushionColour = [0, 100, 0];

        // define pockets
        this.pockets = [
            new Pocket(this.cushionWidth, this.cushionWidth, this.pocketWidth), // top-left corner
            new Pocket(this.width / 2, this.cushionWidth, this.pocketWidth), // top-middle
            new Pocket(this.width - this.cushionWidth, this.cushionWidth, this.pocketWidth), // top-right corner
            new Pocket(this.cushionWidth, this.height - this.cushionWidth, this.pocketWidth), // bottom-left corner
            new Pocket(this.width / 2, this.height - this.cushionWidth, this.pocketWidth), // bottom-middle
            new Pocket(this.width - this.cushionWidth, this.height - this.cushionWidth, this.pocketWidth) // bottom-right corner
        ];

        // define balls
        this.balls = [];

        // create cushion bodies
        this.createCushionBodies();
    }

    display() {
        // draw the cushions
        this.drawCushions();
        this.drawTrapezoidalCushions();

        // adjusted playing area dimensions to fit cushions
        fill(this.colour);
        rect(this.cushionWidth, this.cushionWidth, this.width - 2 * this.cushionWidth, this.height - 2 * this.cushionWidth);

        // draw the pockets
        for (let pocket of this.pockets) {
            pocket.display();
        }

        // draw the "D" line and semi-circle
        this.drawDLineAndCircle();
    }

    drawCushions() {
        fill(this.primaryCushionColour);
        noStroke();

        // draw primary rectangular cushion
        rect(0, 0, this.width, this.cushionWidth); // top cushion
        rect(0, this.height - this.cushionWidth, this.width, this.cushionWidth); // bottom cushion
        rect(0, 0, this.cushionWidth, this.height); // left cushion
        rect(this.width - this.cushionWidth, 0, this.cushionWidth, this.height); // right cushion
    }

    drawTrapezoidalCushions() {
        fill(this.secondaryCushionColour);

        // draw top left trapezoidal cushion
        beginShape();
        vertex(this.pocketWidth + this.secondaryCushionWidth, this.secondaryCushionWidth);
        vertex(this.width / 2 - this.pocketWidth + this.secondaryCushionWidth, this.secondaryCushionWidth);
        vertex(this.width / 2 - this.pocketWidth, 3 * this.secondaryCushionWidth);
        vertex(2 * this.pocketWidth, 2 * this.secondaryCushionWidth);
        endShape(CLOSE);

        // draw top right trapezoidal cushion
        beginShape();
        vertex(this.width - 2 * this.pocketWidth, 2 * this.secondaryCushionWidth);
        vertex(this.width / 2 + this.pocketWidth, 3 * this.secondaryCushionWidth);
        vertex(this.width / 2 + this.pocketWidth - this.secondaryCushionWidth, this.secondaryCushionWidth);
        vertex(this.width - this.pocketWidth - this.secondaryCushionWidth, this.secondaryCushionWidth);
        endShape(CLOSE);

        // draw bottom left trapezoidal cushion
        beginShape();
        vertex(2 * this.pocketWidth, this.height - 2 * this.secondaryCushionWidth);
        vertex(this.width / 2 - this.pocketWidth, this.height - 3 * this.secondaryCushionWidth);
        vertex(this.width / 2 - this.pocketWidth + this.secondaryCushionWidth, this.height - this.secondaryCushionWidth);
        vertex(this.pocketWidth + this.secondaryCushionWidth, this.height - this.secondaryCushionWidth);
        endShape(CLOSE);

        // draw bottom right trapezoidal cushion
        beginShape();
        vertex(this.width - this.pocketWidth - this.secondaryCushionWidth, this.height - this.secondaryCushionWidth);
        vertex(this.width / 2 + this.pocketWidth - this.secondaryCushionWidth, this.height - this.secondaryCushionWidth);
        vertex(this.width / 2 + this.pocketWidth, this.height - 3 * this.secondaryCushionWidth);
        vertex(this.width - 2 * this.pocketWidth, this.height - 2 * this.secondaryCushionWidth);
        endShape(CLOSE);

        // draw left trapzoidal cushion
        beginShape();
        vertex(this.secondaryCushionWidth, this.pocketWidth + this.secondaryCushionWidth);
        vertex(this.secondaryCushionWidth, this.height - this.pocketWidth - this.secondaryCushionWidth);
        vertex(3 * this.secondaryCushionWidth, this.height - this.pocketWidth);
        vertex(2 * this.secondaryCushionWidth, 2 * this.pocketWidth);
        endShape(CLOSE);

        // draw right trapzoidal cushion
        beginShape();
        vertex(this.width - 2 * this.secondaryCushionWidth, 2 * this.pocketWidth);
        vertex(this.width - 3 * this.secondaryCushionWidth, this.height - this.pocketWidth);
        vertex(this.width - this.secondaryCushionWidth, this.height - this.pocketWidth - this.secondaryCushionWidth);
        vertex(this.width - this.secondaryCushionWidth, this.pocketWidth + this.secondaryCushionWidth);
        endShape(CLOSE);
    }

    drawDLineAndCircle() {
        // line and D semi-circle dimensions
        const dRadius = this.height / 8;
        const dLineX = this.width / 4 + 10;

        stroke(255);
        strokeWeight(2);

        // draw the D semi-circle
        noFill();
        arc(dLineX, this.height / 2, dRadius * 2, dRadius * 2, HALF_PI, -HALF_PI);

        // draw the D line
        line(dLineX, this.cushionWidth + 2, dLineX, this.height - this.cushionWidth - 2);

        // reset stroke weight for other elements
        strokeWeight(1);
        stroke(0);
    }

    createCushionBodies() {
        const cushionOptions = {
            isStatic: true,
            restitution: 0.9,
            label: 'cushion'
        };

        // create rectangular cushion for primaryCushionWidth
        const topCushion = Bodies.rectangle(this.width / 2, this.cushionWidth / 2, this.width, this.primaryCushionWidth, cushionOptions);
        const bottomCushion = Bodies.rectangle(this.width / 2, this.height - this.cushionWidth / 2, this.width, this.primaryCushionWidth, cushionOptions);
        const leftCushion = Bodies.rectangle(this.cushionWidth / 2, this.height / 2, this.primaryCushionWidth, this.height, cushionOptions);
        const rightCushion = Bodies.rectangle(this.width - this.cushionWidth / 2, this.height / 2, this.primaryCushionWidth, this.height, cushionOptions);

        // add the cushion bodies
        World.add(world, [topCushion, bottomCushion, leftCushion, rightCushion]);
    }

    getRandomPosition() {
        let valid = false;
        let x, y;

        // keep generating random positions until a valid position is found
        while (!valid) {
            x = random(board.cushionWidth + BALL_DIAMETER, TABLE_WIDTH + offset_x - board.cushionWidth - BALL_DIAMETER);
            y = random(board.cushionWidth + BALL_DIAMETER, TABLE_HEIGHT + offset_y - board.cushionWidth - BALL_DIAMETER);
            valid = this.isPositionValid(x, y);
        }
        return { x, y };
    }

    isPositionValid(x, y) {
        // ensure the new position doesn't overlap with existing balls or pockets
        for (let ball of this.balls) {
            let dx = ball.body.position.x - x;
            let dy = ball.body.position.y - y;
            if (Math.sqrt(dx * dx + dy * dy) < BALL_DIAMETER * 2) return false;
        }
        for (let pocket of this.pockets) {
            let dx = pocket.x - x;
            let dy = pocket.y - y;
            if (Math.sqrt(dx * dx + dy * dy) < POCKET_SIZE) return false;
        }
        return true;
    }
}
