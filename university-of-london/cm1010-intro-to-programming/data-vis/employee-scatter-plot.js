function EmployeeScatterPlot() {
    // Name for the visualisation to appear in the menu bar.
    this.name = 'Employee Satisfaction and Productivity';

    // Each visualisation must have a unique ID with no special characters.
    this.id = 'employee-scatter-plot';

    // Title to display above the plot.
    this.title = 'Employee Satisfaction and Productivity';

    // Names for each axis.
    this.xAxisLabel = 'Employee Satisfaction';
    this.yAxisLabel = 'Employee Productivity';

    var marginSize = 35;

    // Layout object to store all common plot layout parameters and methods.
    this.layout = {
        marginSize: marginSize,

        // Locations of margin positions. Left and bottom have double margin
        // size due to axis and tick labels.
        leftMargin: marginSize * 2,
        rightMargin: width - marginSize,
        topMargin: marginSize,
        bottomMargin: height - marginSize * 2,
        pad: 10,

        // Boolean to enable/disable background grid.
        grid: true,
    };

    // Property to represent whether data has been loaded.
    this.loaded = false;

    // Preload the data. This function is called automatically by the gallery
    // when a visualisation is added.
    this.preload = function () {
        var self = this;
        this.data = loadTable(
            './data/employee-scatter-plot/data.csv',
            'csv',
            'header',

            // Headers
            // 0: Employee ID
            // 1: Employee Satisfaction
            // 2: Employee Productivity

            // Callback function to set the value
            // this.loaded to true.
            function () {
                self.loaded = true;
            }
        );
    };

    // Method to set up the plot
    this.setup = function () {
        // Font sizes
        var defaultFontSize = 12;

        // Font defaults.
        textSize(defaultFontSize);
    };

    // Method to destroy the plot
    this.destroy = function () {};

    // Method to draw the plot
    this.draw = function () {
        if (!this.loaded) {
            console.log('Data not yet loaded');
            return;
        }

        // Draw the title above the plot.
        this.drawTitle();

        // Draw the scatter plot
        this.drawScatterPlot();
    };

    // Method to draw the scatter plot
    this.drawScatterPlot = function () {
        // Draw the background grid
        if (this.layout.grid) {
            this.drawGrid();
        }

        // Draw the x-axis and y-axis labels
        this.drawAxisLabels();

        // Draw the data points
        this.drawDataPoints();
    };

    // Method to draw the background grid
    this.drawGrid = function () {
        strokeWeight(0.5);
        stroke(200);

        // Draw vertical grid lines
        for (var i = 1; i <= 10; i++) {
            var x = map(i, 1, 10, this.layout.leftMargin, this.layout.rightMargin);
            line(x, this.layout.topMargin, x, this.layout.bottomMargin);
        }

        // Draw horizontal grid lines
        for (var i = 0; i <= 100; i += 20) {
            var y = map(i, 0, 100, this.layout.bottomMargin, this.layout.topMargin);
            line(this.layout.leftMargin, y, this.layout.rightMargin, y);
        }
    };

    // Method to draw the x-axis and y-axis labels
    this.drawAxisLabels = function () {
        fill(0);
        textSize(12);
        textAlign(CENTER, CENTER);

        // Draw x-axis tick labels
        for (var i = 1; i <= 10; i++) {
            var x = map(i, 1, 10, this.layout.leftMargin, this.layout.rightMargin);
            text(i, x, this.layout.bottomMargin + this.layout.pad);
        }

        // Draw y-axis tick labels
        textAlign(RIGHT, CENTER);
        for (var i = 0; i <= 100; i += 20) {
            var y = map(i, 0, 100, this.layout.bottomMargin, this.layout.topMargin);
            text(i, this.layout.leftMargin - this.layout.pad, y);
        }

        // Draw x-axis label
        textSize(14);
        textAlign(CENTER, CENTER);
        text(
            this.xAxisLabel,
            (this.layout.leftMargin + this.layout.rightMargin) / 2,
            height - this.layout.marginSize
        );

        // Draw y-axis label
        push();
        translate(
            this.layout.marginSize,
            (this.layout.topMargin + this.layout.bottomMargin) / 2
        );
        rotate(-HALF_PI);
        text(this.yAxisLabel, 0, 0);
        pop();
    };

    // Method to draw the data points
    this.drawDataPoints = function () {
        strokeWeight(8);
        fill(50, 150, 255);
        stroke(50, 150, 255);

        // Draw each data point
        for (var i = 0; i < this.data.getRowCount(); i++) {
            var satisfaction = this.data.getNum(i, 'Satisfaction');
            var productivity = this.data.getNum(i, 'Productivity');
            var x = map(
                satisfaction,
                1,
                10,
                this.layout.leftMargin,
                this.layout.rightMargin
            );
            var y = map(
                productivity,
                0,
                100,
                this.layout.bottomMargin,
                this.layout.topMargin
            );
            point(x, y);
        }
    };

    // Method to draw the plot title
    this.drawTitle = function () {
        fill(0);
        noStroke();
        textAlign(LEFT, TOP);
        textSize(18);
        text(this.title, this.layout.leftMargin, 10);
    };
}
