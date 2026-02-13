/*
    Report / Commentary:

    I built the snooker game by drawing a UI (board, instructions, and a toggle button) on the canvas using p5.js and then implementing physics for the balls, cushions, and the cue using matter.js. To improve code competency, I created Board, Cue, Pocket, and Ball classes using OOP and used functions to organise the code better.

    The board has a cushion, six pockets, 15 red balls, six coloured balls, a cue ball, and a cue. To start the game, the user has to place the ball inside the “D” circle, drawn on the board with a white outline, according to snooker rules. Once the cue ball is placed, the cue is initialised and placed beside the cue ball. The direction of the cue is determined by the position of the user’s cursor.

    The user can draw the cue by clicking and holding a mouse click. The extent to which the mouse click is pressed determines the force applied to the cue ball. When the mouse click is held, the cue moves away from the cue ball. The larger the distance, the greater the force applied to the cue. Drawing the cue using a mouse click provides a better user experience. This was taken as an inspiration from the online snooker game Gamezer.com.

    When the cue ball interacts with other balls or the cushion, the interaction type is logged to the Javascript console as instructed in the assignment.

    The game includes three modes, as instructed in the assignment. The first mode, where both coloured and red balls are placed in their original positions, is enabled by default. All balls, excluding the cue ball, are placed randomly on the board in the second mode. Lastly, in the third mode, the coloured balls are placed in their original positions while the red balls are placed randomly. These positions are determined randomly by choosing a valid position inside the board’s dimensions and where a pocket or another ball doesn’t overlap. The modes can be switched by pressing one of the keys “1”, “2”, and “3” - each representing the mode number. Using keys instead of the mouse to switch the modes provides better usability.

    The game has an added extension called “Mystery Mode”, which can be toggled from the right-hand side of the canvas. In this mode, random 3 of the 6 pockets, determined using Javascript’s Math functions, are blocked when the cue ball is struck. The blocked pockets are coloured red, and the available pockets are coloured black. When a pocket is blocked, the collisions between a pocket and a ball are ignored. When the mode is on, the indicator next to the toggle turns green. This is meant to be a fun mode for the game’s users, and I haven’t seen it implemented before in a snooker game.

    The game could be improved by adding scoring and multiplayer abilities and improving the balls' physics and the algorithm used to pocket balls.

    References:
    - https://www.geeksforgeeks.org/how-to-check-if-given-four-points-form-a-square-or-not-in-javascript/
    - https://www.gamezer.com/en/
*/

// import matter.js library
const { Engine, World, Bodies, Body, Events } = Matter;

// define game constants
const TABLE_WIDTH = 600;
const TABLE_HEIGHT = TABLE_WIDTH / 2;
const BALL_DIAMETER = TABLE_WIDTH / 36;
const POCKET_SIZE = BALL_DIAMETER * 1.5;
const CUE_LENGTH = 400;
const CUE_WIDTH = 10;
const CANVAS_OFFSET = 150;

// define game variables
let engine, world;
let blockedPockets = [];
let board = null;
let cue = null;
let cueBall = null;
let currentMode = 1;
let lastCollisionBody = null;
let mysteryPocketMode = false;
let offset_x, offset_y;

// setup p5.js
function setup() {

    // setup canvas
    createCanvas(TABLE_WIDTH + 200 + CANVAS_OFFSET, TABLE_HEIGHT + 200 + CANVAS_OFFSET);
    offset_x = (width - TABLE_WIDTH - CANVAS_OFFSET) / 2;
    offset_y = (height - TABLE_HEIGHT - CANVAS_OFFSET) / 2;

    // setup matter.js
    engine = Engine.create();
    world = engine.world;
    world.gravity.y = 0;

    // initialize game elements
    initializeBoard();
    initializeBalls();
    initializeCue();

    // setup collision event listener
    Events.on(engine, 'collisionStart', function(event) {
        checkCueBallCollisions(event);
        checkBallCollisions(event);
    });
}

function draw() {
    background(255);

    // update physics engine
    Engine.update(engine);

    // display snooker board
    board.display();

    // display snooker balls
    board.balls.forEach(ball => {
        ball.display();
    });

    // if the cue ball has been initialized, display the cue
    if (cueBall) {
        const angle = atan2(mouseY - cueBall.body.position.y, mouseX - cueBall.body.position.x);
        cue.update(cueBall, angle);
        cue.display();
    }

    // display instructions
    displayInstructions();

    // display mystery mode toggle button
    mysteryModeToggleButton();
}

function initializeBoard() {
    board = new Board(TABLE_WIDTH + offset_x, TABLE_HEIGHT + offset_y, "green");
    World.add(world, board);
}

function initializeBalls() {
    // remove existing red and coloured balls from the world
    board.balls.filter(ball => ball.colour !== 'white').forEach(ball => {
        ball.remove();
    });

    // remove existing red and coloured balls from the balls array
    board.balls = board.balls.filter(ball => ball.colour === 'white');

    // switch between game modes
    // mode 1: red balls in triangle, coloured balls in fixed positions
    if (currentMode === 1) {
        placeRedBallsNormally();
        placeColouredBallsNormally();
    }
    // mode 2: all balls placed randomly
    else if (currentMode === 2) {
        placeRedBallsRandomly();
        placeColouredBallsRandomly();
    }
    // mode 3: red balls placed randomly, coloured balls in fixed positions
    else if (currentMode === 3) {
        placeRedBallsRandomly();
        placeColouredBallsNormally();
    }
}

function placeRedBallsNormally() {
    const redBallStartX = TABLE_WIDTH / 1.5 + offset_x;
    const redBallStartY = TABLE_HEIGHT / 3 + offset_y;
    const redBallSpacingX = BALL_DIAMETER * 1.1;
    const redBallSpacingY = BALL_DIAMETER * 0.95;

    // create red balls in a triangle formation for snooker
    for (let i = 0; i < 5; i++) {
        for (let j = 0; j <= i; j++) {
            let ball = new Ball(
                redBallStartX + i * redBallSpacingY,
                redBallStartY + (i / 2 - j) * redBallSpacingX,
                BALL_DIAMETER,
                'red'
            );
            World.add(world, ball.body);
            board.balls.push(ball);
        }
    }
}

function placeRedBallsRandomly() {
    // create red balls at random positions
    for (let i = 0; i < 15; i++) {
        let pos = board.getRandomPosition();
        let ball = new Ball(pos.x, pos.y, BALL_DIAMETER, 'red');
        World.add(world, ball.body);
        board.balls.push(ball);
    }
}

function placeColouredBallsNormally() {
    // define coloured ball positions
    const defaultColouredBallPositions = [
        { x: TABLE_WIDTH / 7 + offset_x - 1, y: TABLE_HEIGHT / 6 + offset_y, colour: 'green' },
        { x: TABLE_WIDTH / 7 + offset_x - 1, y: TABLE_HEIGHT / 3 + offset_y, colour: 'brown' },
        { x: TABLE_WIDTH / 7 + offset_x - 1, y: TABLE_HEIGHT / 2 + offset_y, colour: 'yellow' },
        { x: TABLE_WIDTH / 2 + 50, y: TABLE_HEIGHT / 3 + offset_y, colour: 'blue' },
        { x: TABLE_WIDTH / 1.25 + 5, y: TABLE_HEIGHT / 3 + offset_y, colour: 'pink' },
        { x: TABLE_WIDTH + 25, y: TABLE_HEIGHT / 3 + offset_y, colour: 'black' }
    ];

    // create coloured balls at fixed positions
    defaultColouredBallPositions.forEach(pos => {
        let ball = new Ball(pos.x, pos.y, BALL_DIAMETER, pos.colour);
        World.add(world, ball.body);
        board.balls.push(ball);
    });
}

function placeColouredBallsRandomly() {
    // colours of the balls
    const colours = ['yellow', 'green', 'brown', 'blue', 'pink', 'black'];

    // create coloured balls at random positions
    colours.forEach(colour => {
        let pos = board.getRandomPosition();
        let ball = new Ball(pos.x, pos.y, BALL_DIAMETER, colour);
        World.add(world, ball.body);
        board.balls.push(ball);
    });
}

function initializeCue() {
    cue = new Cue(0, 0, CUE_LENGTH, CUE_WIDTH);
    World.add(world, cue);
}

function initializeCueBall() {
    cueBall = new Ball(TABLE_WIDTH / 4 + offset_x, TABLE_HEIGHT / 2 + offset_y, BALL_DIAMETER, 'white');
    World.add(world, cueBall.body);

    // add the cue ball to the balls array
    board.balls.push(cueBall);
}

function mousePressed() {
    // check if the mouse is within the bounds of the mystery mode toggle button
    if (mouseX >= TABLE_WIDTH + 120 && mouseX <= TABLE_WIDTH + 280 && mouseY >= 150 && mouseY <= 190) {
        mysteryPocketMode = !mysteryPocketMode;
        if (!mysteryPocketMode) {
            // clear blocked pockets if mode is turned off
            blockedPockets = [];
        }
        return;
    }

    // check if the cue ball has been initialized
    if (cueBall === null) {
        // define the D circle's center and radius
        const circleCenter = { x: board.width / 4 + 12, y: board.height / 2 };
        const circleRadius = board.height / 7.5;

        // distance between D circle's center and mouse coordinates
        const distance = calculateDistance(circleCenter, { x: mouseX, y: mouseY });

        // check if the mouse is within the D circle
        if (distance < circleRadius && mouseX <= circleCenter.x) {
            initializeCueBall();
            Body.setPosition(cueBall.body, { x: mouseX, y: mouseY });
        }
        else {
            // show an error message if the mouse is outside the
            // D circle
            window.alert('The cue ball must be placed within the left half of the D circle.');
        }
    }
    else {
        // strike the cue ball if cue ball has already been initialized
        cue.startStrike();
    }
}

// handles cue ball strike and generates random blocked pockets if mystery mode is on
function mouseReleased() {
    if (cueBall && cueBall.body) {
        if (mysteryPocketMode) {
            // block 3 random pockets
            blockedPockets = [];
            while (blockedPockets.length < 3) {
                // generate a random pocket index
                let randomPocketIndex = Math.floor(Math.random() * board.pockets.length);
                if (!blockedPockets.includes(randomPocketIndex)) {
                    blockedPockets.push(randomPocketIndex);
                }
            }
        }
        // strike the cue ball
        cue.strike(cueBall);
    }
}

// handles switching between game modes
function keyPressed() {
    previousMode = currentMode;
    if (key === '1') {
        currentMode = 1;
    } else if (key === '2') {
        currentMode = 2;
    } else if (key === '3') {
        currentMode = 3;
    }
    // re-initialize the balls only if the game mode has changed
    if (previousMode !== currentMode) {
        initializeBalls();
    }
}

// console logs cue ball's collisions
function checkCueBallCollisions(event) {
    if (cueBall && cueBall.body) {
        for (let pair of event.pairs) {
            // check if one of the bodies is the cue ball
            if (pair.bodyA === cueBall.body || pair.bodyB === cueBall.body) {
                let otherBody = pair.bodyA === cueBall.body ? pair.bodyB : pair.bodyA;
                // only log the collision if it's with a different body
                if (otherBody !== lastCollisionBody) {
                    if (otherBody.label === 'redBall') {
                        console.log('Cue-red impact');
                    } else if (otherBody.label === 'colouredBall') {
                        console.log('Cue-colour impact');
                    } else if (otherBody.label === 'cushion') {
                        console.log('Cue-cushion impact');
                    }
                    lastCollisionBody = otherBody;
                }
            }
        }
    }
}

// handles ball collisions with pockets
function checkBallCollisions(event) {
    event.pairs.forEach(pair => {
        // pass the ball body to the isBallPocketed function
        if (pair.bodyB.label === 'Pocket') {
            isBallPocketed(pair.bodyA);
        } else if (pair.bodyA.label === 'Pocket') {
            isBallPocketed(pair.bodyB);
        }
    });
}

// checks if a ball is pocketed when it collides with a pocket
function isBallPocketed(ballBody) {
    // find the ball in the balls array
    let ball = board.balls.find(b => b.body === ballBody);

    // check if the ball is within a pocket
    if (ball) {
        board.pockets.forEach(pocket => {
            let distance = calculateDistance(ball.body.position, pocket);

            if (distance < (POCKET_SIZE / 3)) {
                // skip pocketing if the pocket is blocked by mystery mode
                if (mysteryPocketMode && blockedPockets.includes(board.pockets.indexOf(pocket))) {
                    return;
                }

                // handle pocketed ball
                ball.pocketed(pocket);

                if (ball.colour === 'red' || ball.colour === 'white') {
                    // remove the ball from the balls array
                    board.balls = board.balls.filter(b => b !== ball);

                    // reset cueBall variable if cue ball is pocketed
                    if (ball.colour === 'white') {
                        cueBall = null;
                    }
                }
            }
        });
    }
}

// shows game mode switching instructions
function displayInstructions() {
    textSize(16);
    fill(0);
    strokeWeight(0);
    text("Game Modes:", offset_x, TABLE_HEIGHT + offset_y + 50);
    text("1: Normal mode - Red balls in triangle, coloured balls in fixed positions", offset_x, TABLE_HEIGHT + offset_y + 70);
    text("2: Random mode - All balls placed randomly", offset_x, TABLE_HEIGHT + offset_y + 90);
    text("3: Mixed mode - Red balls placed randomly, coloured balls in fixed positions", offset_x, TABLE_HEIGHT + offset_y + 110);
    text("Press '1', '2', or '3' to switch modes", offset_x, TABLE_HEIGHT + offset_y + 130);
}

// shows mystery mode toggle button
function mysteryModeToggleButton() {
    stroke(0);
    strokeWeight(1);
    fill(255);
    rect(TABLE_WIDTH + 120, 150, 200, 40);
    fill(0);
    strokeWeight(0);
    textSize(16);
    text("Toggle Mystery Mode", TABLE_WIDTH + 125, 175);
    textSize(12);
    text("(3 random blocked pockets on strike)", TABLE_WIDTH + 120, 205);

    // show status indicator of mystery mode
    if (mysteryPocketMode) {
        fill(0, 255, 0);
    } else {
        fill(255, 0, 0);
    }

    ellipse(TABLE_WIDTH + 300, 170, 20, 20);
}

function calculateDistance(point1, point2) {
    const dx = point1.x - point2.x;
    const dy = point1.y - point2.y;
    return Math.sqrt(dx * dx + dy * dy);
}
