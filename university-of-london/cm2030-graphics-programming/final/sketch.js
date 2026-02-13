// COMMENTARY
/*
I completed the image processing application by using p5.js, ml5.js, and objectdetect.js
from the week 17-19 starter code. I used the starter code to implement the face detection
and the ml5js's faceapi to detect face structure.

My application allows for thresholding in each of the RGB color channels. I achieved this
by creating a thresholded image for each channel, where pixels are set to black or white
based on a comparison with a threshold value. The threshold values can be adjusted using
sliders. The result of thresholding in each channel is different due to the varying intensity
of colors in the original image. For instance, the red channel thresholding highlights areas
with high red intensity while suppressing others. The green and blue channel thresholding
similarly emphasize green and blue intensity, respectively. The thresholded images can be
used to isolate specific color information from the original image. This can be useful for
applications such as object detection or image segmentation.

My application also converts the image into YCbCr and HSV color spaces and performs thresholding
using a static 128 value. The YCbCr conversion highlights the luminance component, making it useful
for processing in varying lighting conditions. The HSV conversion separates color information
(hue) from intensity (value), which can be advantageous for certain applications. The thresholded
images in these color spaces when compared to the RGB thresholded images shows that the YCbCr
and HSV thresholded images can provide different perspectives, such as emphasizing brightness
or color information. This can be useful for applications such as skin detection or color-based
object detection.

I faced a few issues with the face detection and structure detection. The face detection
was not working as expected initially, but I was able to resolve it by adjusting the
face detection coordinates (using a helper function) based on the image dimensions.
The face structure detection was also challenging as it required a lot of trial and
error to understand the structure and draw the facial features correctly. I was able
to solve this by referring to the ml5.js documentation and code examples.

In addition to the face detection and structure detection issues, I also faced challenges
with converting the formulas for YCbCr and HSV into code. The mathematical formulas for
these conversions involve complex operations and it was difficult to translate these
into code. I had to carefully understand the formulas and ensure that the code correctly
implemented these. Debugging the code for these conversions was also challenging as
it was difficult to visually verify if the conversions were correct.

I was able to successfully complete the project, but if I had more time, I would have
implemented emotion recognition using the faceApi. I read online on how people have used
the faceApi to detect emotions and I would have liked to implement this feature in my
project.

Face structure detection using the ml5.js library's faceApi is the extension I coded.
This feature detects and draws the structure of faces, including outlines, eyes, nose,
and mouth. The coordinates of the facial features provided by the faceApi are used to
draw the facial structure.
*/

// CONSTANTS
const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 900;
const IMG_WIDTH = 160;
const IMG_HEIGHT = 120;
const PIXEL_DENSITY = 2;
const BLUR_RADIUS = 5;

// GLOBAL VARIABLES
let video;
let img;
let detector;
var classifier = objectdetect.frontalface;
var faces;
let modifiedImg;
let faceStructureImg;
let redImg, greenImg, blueImg;
let redThresholdImg, greenThresholdImg, blueThresholdImg;
let redSlider, greenSlider, blueSlider;
let ycbcrImg, hsvImg;
let ycbcrThresholdImg, hsvThresholdImg;
let imageCaptured = false;
let faceModificationMode = ''; // 'g' for greyscale, 'b' for blur, 'c' for color conversion, 'p' for pixelate
let faceapi;
let detections = [];

function setup() {
    // Setup canvas
    createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
    pixelDensity(PIXEL_DENSITY);

    // Initialize the webcam feed
    video = createCapture(VIDEO);
    video.size(IMG_WIDTH, IMG_HEIGHT);
    video.hide();

    // Initialize sliders for threshold values for each color channel
    redSlider = createSlider(0, 255, 128);
    redSlider.position(20, 340);
    greenSlider = createSlider(0, 255, 128);
    greenSlider.position(200, 340);
    blueSlider = createSlider(0, 255, 128);
    blueSlider.position(380, 340);

    // Hide sliders by default
    redSlider.hide();
    greenSlider.hide();
    blueSlider.hide();

    // Initialize the face detection detector (from week 17-19 starter code)
    var scaleFactor = 1.2;
    detector = new objectdetect.detector(IMG_WIDTH, IMG_HEIGHT, scaleFactor, classifier);
    faceImg = createImage(IMG_WIDTH, IMG_HEIGHT);

    // Create a button to capture the image
    button = createButton('Capture');
    button.mousePressed(captureImage);
    button.position(20, 780);

    // Initialize faceapi for face structure detection
    const detectionOptions = {
        withLandmarks: true,
        withDescriptors: false,
    };
    faceapi = ml5.faceApi(video, detectionOptions, modelLoaded);
}

function draw() {
    // Clear the canvas
    background(255);

    // Display the webcam image or captured image based on the imageCaptured flag
    if (!imageCaptured) {
        // Display the live webcam feed
        image(video, 0, 30, IMG_WIDTH, IMG_HEIGHT);
    }
    else {
        // Display the captured image
        image(img, 0, 30, IMG_WIDTH, IMG_HEIGHT);
    }

    if (modifiedImg) {
        // Display the modified image (greyscale + brightness increase)
        image(modifiedImg, 180, 30, IMG_WIDTH, IMG_HEIGHT);
    }

    // Display original color channel images in the second row
    if (redImg && greenImg && blueImg) {
        image(redImg, 0, 180, IMG_WIDTH, IMG_HEIGHT);
        image(greenImg, 180, 180, IMG_WIDTH, IMG_HEIGHT);
        image(blueImg, 360, 180, IMG_WIDTH, IMG_HEIGHT);
    }

    // Apply thresholding and display thresholded images in the third row based on slider values
    if (img) {
        redThresholdImg = createThresholdImage(img, redSlider.value(), 'red');
        greenThresholdImg = createThresholdImage(img, greenSlider.value(), 'green');
        blueThresholdImg = createThresholdImage(img, blueSlider.value(), 'blue');

        image(redThresholdImg, 0, 330, IMG_WIDTH, IMG_HEIGHT);
        image(greenThresholdImg, 180, 330, IMG_WIDTH, IMG_HEIGHT);
        image(blueThresholdImg, 360, 330, IMG_WIDTH, IMG_HEIGHT);
    }

    // Display the YCbCr and HSV converted images in the fourth row
    if (ycbcrImg && hsvImg) {
        image(img, 0, 480, IMG_WIDTH, IMG_HEIGHT); // Original webcam snapshot
        image(ycbcrImg, 180, 480, IMG_WIDTH, IMG_HEIGHT); // YCbCr converted image
        image(hsvImg, 360, 480, IMG_WIDTH, IMG_HEIGHT); // HSV converted image
    }

    // Display the thresholded YCbCr and HSV images in the fifth row
    if (ycbcrThresholdImg && hsvThresholdImg) {
        // Skip the first column, which displays the original webcam snapshot
        image(ycbcrThresholdImg, 180, 630, IMG_WIDTH, IMG_HEIGHT); // Display YCbCr thresholded image
        image(hsvThresholdImg, 360, 630, IMG_WIDTH, IMG_HEIGHT); // Display HSV thresholded image
    }

    // Face detection feed (from week 17-19 starter code)
    faceImg.copy(video, 0, 0, video.width, video.height, 0, 0, video.width, video.height);
    faces = detector.detect(faceImg.canvas);

    // Apply face modification based on the selected mode
    switch (faceModificationMode) {
        case 'g': // Greyscale
            let greyFaceImg = createImage(IMG_WIDTH, IMG_HEIGHT);
            greyFaceImg.copy(faceImg, 0, 0, IMG_WIDTH, IMG_HEIGHT, 0, 0, IMG_WIDTH, IMG_HEIGHT);
            convertToGrayscale(greyFaceImg);
            image(greyFaceImg, 0, 630, IMG_WIDTH, IMG_HEIGHT);
            break;
        case 'b': // Blur
            let blurredFaceImg = createBlurredImage(faceImg, faces);
            image(blurredFaceImg, 0, 630, IMG_WIDTH, IMG_HEIGHT);
            break;
        case 'c': // Color conversion (reusing the convertToYCbCr function)
            let colorConvertedFaceImg = convertToYCbCr(faceImg);
            image(colorConvertedFaceImg, 0, 630, IMG_WIDTH, IMG_HEIGHT);
            break;
        case 'p': // Pixelate
            let pixelatedFaceImg = createPixelatedImage(faceImg, faces);
            image(pixelatedFaceImg, 0, 630, IMG_WIDTH, IMG_HEIGHT);
            break;
        default:
            // Display the face detection feed in the fifth row first column
            image(faceImg, 0, 630, IMG_WIDTH, IMG_HEIGHT);
            break;
    }

    strokeWeight(2);
    stroke(255);
    noFill();

    // Draw the face detection rectangles (from week 17-19 starter code)
    for (var i = 0; i < faces.length; i++) {
        var face = faces[i];
        if (face[4] > 4) {
            rect(face[0] + 0, face[1] + 630, face[2], face[3]);
        }
    }

    // Extension: Display the face structure image (first row, third column) and draw the face structure
    if (faceStructureImg) {
        image(faceStructureImg, 360, 30, IMG_WIDTH, IMG_HEIGHT);

        // Face structure drawing
        if (detections.length > 0) {
            // Loop through each detection
            detections.forEach(detection => {
                // Draw face outline
                drawLandmark(detection.landmarks.positions.slice(0, 17), false);

                // Draw left eye
                drawLandmark(detection.landmarks.positions.slice(36, 42), true);

                // Draw right eye
                drawLandmark(detection.landmarks.positions.slice(42, 48), true);

                // Draw nose
                drawLandmark(detection.landmarks.positions.slice(27, 36), false);

                // Draw mouth
                drawLandmark(detection.landmarks.positions.slice(48, 60), true);
                drawLandmark(detection.landmarks.positions.slice(60, 68), true);
            });
        }
    }

    // Draw labels for the images
    drawLabels();
}

function drawLabels() {
    fill(0);
    noStroke();

    // Label for the live webcam feed
    text('Webcam image', 0, 20);

    // Check if an image has been captured and draw the labels accordingly
    if (imageCaptured) {
        // Label for the grayscale image with increased brightness
        text('Grayscale and brightness + 20%', 180, 20);
        text('Extension (face structure)', 360, 20);

        // Labels for the color channel images
        text('Red channel', 0, 170);
        text('Green channel', 180, 170);
        text('Blue channel', 360, 170);

        // Labels for the threshold images
        text('Threshold image', 0, 320);
        text('Threshold image', 180, 320);
        text('Threshold image', 360, 320);

        // Label for the repeated webcam image
        text('Webcam image (repeat)', 0, 470);

        // Labels for the color space converted images
        text('Colour space 1 (YCbCr)', 180, 470);
        text('Colour space 2 (HSV)', 360, 470);

        // Labels for the face detection feed
        text('Face detection (use g,b,c,p keys)', 0, 620);

        // Labels for the threshold images from color spaces
        text('Threshold image (128)', 180, 620);
        text('Threshold image (128)', 360, 620);
    }
    else {
        text('Face detection', 0, 620);
    }
}

// Extension: Load the faceapi model and perform face detection
function modelLoaded() {
    console.log("Model Loaded! (faceapi)");
    faceapi.detect(gotResults);
}

// Extension: Draw the face structure
function drawLandmark(positions, closed) {
    beginShape();
    positions.forEach(pos => {
        vertex(pos.x + 360, pos.y + 30);
    });
    if (closed) {
        endShape(CLOSE);
    } else {
        endShape();
    }
}

function gotResults(err, result) {
    if (err) {
        console.log(err);
        return;
    }
    detections = result;
    draw();
}

// Handle key presses to change the face modification mode
function keyPressed() {
    if (key === 'g' || key === 'G') {
      faceModificationMode = 'g'; // Greyscale
    } else if (key === 'b' || key === 'B') {
      faceModificationMode = 'b'; // Blur
    } else if (key === 'c' || key === 'C') {
      faceModificationMode = 'c'; // Color conversion
    }
    else if (key === 'p' || key === 'P') {
        faceModificationMode = 'p'; // Pixelate
    }
}

// Listener for the capture button
function captureImage() {
    // Capture the image from the webcam feed
    img = video.get();

    // Scale the image
    img.resize(IMG_WIDTH, IMG_HEIGHT);

    // Make copies of the captured image
    modifiedImg = img.get();
    faceStructureImg = img.get();

    // Set the imageCaptured flag to true
    imageCaptured = true;

    // Make copies of the captured image for red, green, and blue channels
    redImg = img.get();
    greenImg = img.get();
    blueImg = img.get();

    // Convert the image to grayscale
    convertToGrayscale(modifiedImg, 1.2);
    splitColorChannels(redImg, greenImg, blueImg);

    // Convert and store the YCbCr and L*a*b* images
    ycbcrImg = convertToYCbCr(img);
    hsvImg = convertToHSV(img);

    // Perform thresholding
    ycbcrThresholdImg = createColourSpaceThresholdImage(ycbcrImg, 128);
    hsvThresholdImg = createColourSpaceThresholdImage(hsvImg, 128);

    // Show sliders
    redSlider.show();
    greenSlider.show();
    blueSlider.show();

    // Extension: Reset existing detections and perform face detection on the newly captured image
    detections = [];
    faceapi.detect(gotResults);
}

// Converts image to grayscale and optionally increases its brightness
function convertToGrayscale(img, brightnessFactor = 1.0) {
    img.loadPixels();
    for (let y = 0; y < img.height; y++) {
        for (let x = 0; x < img.width; x++) {
            let index = (x + y * img.width) * 4;
            let r = img.pixels[index];
            let g = img.pixels[index + 1];
            let b = img.pixels[index + 2];
            let avg = (r + g + b) / 3 * brightnessFactor;
            avg = avg > 255 ? 255 : avg; // Ensure the value doesn't exceed 255
            img.pixels[index] = avg;
            img.pixels[index + 1] = avg;
            img.pixels[index + 2] = avg;
        }
    }
    img.updatePixels();
}

// Splits the image into its red, green, and blue channels
function splitColorChannels(redImg, greenImg, blueImg) {
    redImg.loadPixels();
    greenImg.loadPixels();
    blueImg.loadPixels();

    for (let i = 0; i < redImg.pixels.length; i += 4) {
        // Remove green and blue channels
        redImg.pixels[i + 1] = 0;
        redImg.pixels[i + 2] = 0;

        // Remove red and blue channels
        greenImg.pixels[i] = 0;
        greenImg.pixels[i + 2] = 0;

        // Remove red and green channels
        blueImg.pixels[i] = 0;
        blueImg.pixels[i + 1] = 0;
    }

    // Update the pixels
    redImg.updatePixels();
    greenImg.updatePixels();
    blueImg.updatePixels();
}

// Creates a thresholded image based on a specific channel and threshold value
function createThresholdImage(img, threshold, channel) {
    // Create a copy of the original image
    let thresholdImg = img.get();
    thresholdImg.loadPixels();

    // Modify the image
    for (let i = 0; i < thresholdImg.pixels.length; i += 4) {
        switch (channel) {
            case 'red':
                thresholdImg.pixels[i] = thresholdImg.pixels[i] < threshold ? 0 : 255;
                thresholdImg.pixels[i + 1] = 0; // remove green
                thresholdImg.pixels[i + 2] = 0; // remove blue
                break;
            case 'green':
                thresholdImg.pixels[i] = 0; // remove red
                thresholdImg.pixels[i + 1] = thresholdImg.pixels[i + 1] < threshold ? 0 : 255;
                thresholdImg.pixels[i + 2] = 0; // remove blue
                break;
            case 'blue':
                thresholdImg.pixels[i] = 0; // remove red
                thresholdImg.pixels[i + 1] = 0; // remove green
                thresholdImg.pixels[i + 2] = thresholdImg.pixels[i + 2] < threshold ? 0 : 255;
                break;
        }
    }

    // Update the pixels
    thresholdImg.updatePixels();
    return thresholdImg;
}

// Converts an RGB image to YCbCr
function convertToYCbCr(img) {

    // Create a new image to store the converted values
    let newImg = createImage(img.width, img.height);
    img.loadPixels();
    newImg.loadPixels();

    // Modify the image
    for (let i = 0; i < img.pixels.length; i += 4) {
        let r = img.pixels[i];
        let g = img.pixels[i + 1];
        let b = img.pixels[i + 2];

        // Apply the RGB to YCbCr conversion formulae
        let y = 0.299 * r + 0.587 * g + 0.114 * b;
        let cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        let cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

        // Assign the converted values to the new image pixels
        newImg.pixels[i] = y;
        newImg.pixels[i + 1] = cb;
        newImg.pixels[i + 2] = cr;
        newImg.pixels[i + 3] = img.pixels[i + 3];
    }

    // Update the pixels
    newImg.updatePixels();
    return newImg;
}

// Converts RGB image to HSV
function convertToHSV(img) {
    // Create a new image to store the converted values
    let newImg = createImage(img.width, img.height);
    img.loadPixels();
    newImg.loadPixels();

    // Modify the image
    for (let i = 0; i < img.pixels.length; i += 4) {
        let r = img.pixels[i] / 255;
        let g = img.pixels[i + 1] / 255;
        let b = img.pixels[i + 2] / 255;

        let max = Math.max(r, g, b);
        let min = Math.min(r, g, b);
        let delta = max - min;

        // Calculate H, S, V
        let h, s, v;
        // Saturation
        s = max === 0 ? 0 : delta / max;
        // Value
        v = max;

        // Hue calculation
        if (delta === 0) {
            // Monochrome image (no hue)
            h = 0;
        } else {
            if (r === max) {
                h = (g - b) / delta + (g < b ? 6 : 0);
            } else if (g === max) {
                h = (b - r) / delta + 2;
            } else {
                h = (r - g) / delta + 4;
            }
            h /= 6;
        }

        // Assign the HSV values to newImg's pixels
        newImg.pixels[i] = h * 255;
        newImg.pixels[i + 1] = s * 255;
        newImg.pixels[i + 2] = v * 255;
        newImg.pixels[i + 3] = 255;
    }

    // Update the pixels
    newImg.updatePixels();
    return newImg;
}

// Creates a thresholded image based on a specific colour space and threshold value
function createColourSpaceThresholdImage(colImg, thresholdValue) {
    // Create a new image to store the thresholded values
    let tImg = createImage(colImg.width, colImg.height);
    colImg.loadPixels();
    tImg.loadPixels();

    // Modify the image
    for (let i = 0; i < colImg.pixels.length; i += 4) {
        let r = colImg.pixels[i];
        let g = colImg.pixels[i + 1];
        let b = colImg.pixels[i + 2];
        let v = (r + g + b) / 3 >= thresholdValue ? 255 : 0;
        tImg.pixels[i] = v;
        tImg.pixels[i + 1] = v;
        tImg.pixels[i + 2] = v;
        tImg.pixels[i + 3] = 255;
    }

    // Update the pixels
    tImg.updatePixels();
    return tImg;
}

// Creates a blurred image based on the detected faces
function createBlurredImage(img, faces) {
    // Create a copy of the original image
    let newImg = img.get();
    newImg.loadPixels();

    // Apply the blur effect to the detected faces
    faces.forEach((face) => {
        let [xStart, yStart, faceWidth, faceHeight] = adjustFaceCoordinates(face, video.width, video.height, img.width, img.height);

        for (let y = yStart; y < yStart + faceHeight; y++) {
            for (let x = xStart; x < xStart + faceWidth; x++) {
                let sumR = 0, sumG = 0, sumB = 0;
                let count = 0;

                // Kernel calculation
                for (let ky = -BLUR_RADIUS; ky <= BLUR_RADIUS; ky++) {
                    for (let kx = -BLUR_RADIUS; kx <= BLUR_RADIUS; kx++) {
                        let nx = x + kx;
                        let ny = y + ky;

                        // Check if the pixel is within the image boundaries
                        if (nx >= 0 && nx < img.width && ny >= 0 && ny < img.height) {
                            let idx = (nx + ny * img.width) * 4;
                            sumR += newImg.pixels[idx];
                            sumG += newImg.pixels[idx + 1];
                            sumB += newImg.pixels[idx + 2];
                            count++;
                        }
                    }
                }

                // Averaging the sum to get the blurred pixel value
                let pixelIndex = (x + y * img.width) * 4;
                newImg.pixels[pixelIndex] = sumR / count;
                newImg.pixels[pixelIndex + 1] = sumG / count;
                newImg.pixels[pixelIndex + 2] = sumB / count;
            }
        }
    });

    // Update the pixels
    newImg.updatePixels();
    return newImg;
}

// Creates a pixelated image based on the detected faces
function createPixelatedImage(img, faces) {
    // Define block size
    let blockSize = 5;

    // Create a copy of the original image
    let outImage = img.get();
    outImage.loadPixels();

    // Convert the entire image to grayscale using existing method
    convertToGrayscale(outImage);

    faces.forEach((face) => {
        // Convert the face detection coordinates to the original image
        let [xStart, yStart, faceWidth, faceHeight] = adjustFaceCoordinates(face, video.width, video.height, img.width, img.height);

        // Pixelate each face area
        for (let y = yStart; y < yStart + faceHeight; y += blockSize) {
            for (let x = xStart; x < xStart + faceWidth; x += blockSize) {
                let sum = 0;
                let count = 0;

                // Calculate the average pixel intensity within a block
                for (let by = 0; by < blockSize; by++) {
                    for (let bx = 0; bx < blockSize; bx++) {
                        if (x + bx < img.width && y + by < img.height) {
                            let index = ((x + bx) + (y + by) * img.width) * 4;
                            sum += outImage.pixels[index];
                            count++;
                        }
                    }
                }
                let avePixInt = sum / count;

                // Set the entire block to the average pixel intensity
                for (let by = 0; by < blockSize; by++) {
                    for (let bx = 0; bx < blockSize; bx++) {
                        if (x + bx < img.width && y + by < img.height) {
                            outImage.set(x + bx, y + by, color(avePixInt, avePixInt, avePixInt));
                        }
                    }
                }
            }
        }
    });

    outImage.updatePixels();
    return outImage;
}

// Helper function to adjust the face coordinates based on the image dimensions
function adjustFaceCoordinates(face, videoWidth, videoHeight, imgWidth, imgHeight) {
    let [xStart, yStart, faceWidth, faceHeight] = face;
    xStart = Math.floor(xStart * (imgWidth / videoWidth));
    yStart = Math.floor(yStart * (imgHeight / videoHeight));
    faceWidth = Math.floor(faceWidth * (imgWidth / videoWidth));
    faceHeight = Math.floor(faceHeight * (imgHeight / videoHeight));
    return [xStart, yStart, faceWidth, faceHeight];
}
