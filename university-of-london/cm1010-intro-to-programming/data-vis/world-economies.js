function WorldEconomies() {
    // Name for the visualisation to appear in the menu bar.
    this.name = "World's Biggest 20 Economies by GDP";

    // Each visualisation must have a unique ID with no special characters.
    this.id = 'world-economies';

    // Property to represent whether data has been loaded.
    this.loaded = false;

    // Preload the data. This function is called automatically by the
    // gallery when a visualisation is added.
    this.preload = function() {
        var self = this;
        this.data = loadTable(
            './data/world-economies/gdp.csv', 'csv', 'header',
            // Callback function to set the value
            // this.loaded to true.
            function() {
                self.loaded = true;
            });
    };
    this.setup = function() {
    };

    this.destroy = function () {
    };

    this.draw = function() {
        if (!this.loaded) {
            console.log('Data not yet loaded');
            return;
        }

        // Get the country names.
        var labels = this.data.getColumn('country');

        // Set the title.
        var title = "World's Biggest 20 Economies";

        // Set the colours for each country.
        var colours = [
            '#0c9a9f',
            '#dfa096',
            '#d18e2e',
            '#a0e2b2',
            '#ab1d91',
            '#1675a1',
            '#f6b038',
            '#f16af9',
            '#4f4b4e',
            '#2d8a7e',
            '#ce5c5c',
            '#717375',
            '#b7e5e5',
            '#f5a623',
            '#5c5f5d',
            '#2d5c5f',
            '#b0b3b3',
            '#a96b64',
            '#bc9f9a',
            '#c7c2c2',
        ];

        // Set the background color and the stroke weight.
        background(255);
        strokeWeight(1);

        // Calculate the total value of all data points
        var totalGdp = 0;
        for (var i = 0; i < this.data.getRowCount(); i++) {
            totalGdp += this.data.getNum(i, 'gdp');
        }

        // Determine the number of rows and columns for the waffle chart
        var rows = 10;
        var cols = 10;

        // Calculate the total number of cells in the waffle chart
        var totalCells = rows * cols;

        // create totalCells rectangles
        for (var i = 0; i < totalCells; i++) {
            // Calculate the x and y position of each cell
            var x = (i % cols) * ((width-400) / cols) + 100;
            var y = floor(i / cols) * (height / rows);

            // Calculate the width and height of each cell
            var w = (width - 400) / cols;
            var h = (height) / rows;

            // Calculate the total value of the cells that have been drawn
            var cellValue = totalGdp / totalCells;

            // Calculate the value of the data point that should be drawn in the current cell
            var dataValue = 0;
            for (var j = 0; j < this.data.getRowCount(); j++) {
                dataValue += this.data.getNum(j, 'gdp');
                if (dataValue > cellValue * i) {
                    // Set the color of the cell
                    fill(colours[j]);
                    break;
                }
            }

            // Draw the cell
            stroke(0);
            rect(x, y, w, h);
        }

        // Create a legend for the waffle chart
        this.createLegend(colours, labels);

    };

    this.createLegend = function(colours, labels) {
        // Set the legend title
        var legendTitle = 'Legend: Country';

        // Set the legend position
        // make sure the legend is positioned to the right of the waffle chart
        var legendX = width - 180;
        var legendY = height * 0.1;

        // Set the legend box size
        var legendWidth = width * 0.2;
        var legendHeight = height * 0.55;

        // Set the legend box stroke weight
        strokeWeight(0);

        // Draw the legend box
        fill(255);
        rect(legendX, legendY, legendWidth, legendHeight);

        // Draw the legend title
        fill(0);
        noStroke();
        textAlign(LEFT, CENTER);
        textSize(12);
        text(legendTitle, legendX + 5, legendY + 5, legendWidth - 10, 20);

        // Draw the legend items
        for (var i = 0; i < this.data.getRowCount(); i++) {
            // Calculate the x and y position of each legend item
            var x = legendX + 5;
            var y = legendY + 25 + 20 * i;

            // Set the legend item width and height
            var w = 20;
            var h = 20;

            // Set the legend item stroke
            strokeWeight(1);
            stroke(0);

            // Set the legend item fill color
            fill(colours[i]);

            // Draw the legend item
            rect(x, y, w, h);

            // Set the legend item text position
            x += w + 5;
            y += h / 10;

            // Set the legend item text color
            fill(0);

            // Draw the legend item text
            noStroke();
            textAlign(LEFT, CENTER);
            textSize(12);
            text(labels[i], x, y, legendWidth - 10, 20);
        }
    }
}
