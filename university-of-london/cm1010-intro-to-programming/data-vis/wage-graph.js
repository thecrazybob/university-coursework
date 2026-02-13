function WageGraph() {
    // Name for the visualisation to appear in the menu bar.
    this.name = 'Wage Graph in the US: 2000-2021';

    // Each visualisation must have a unique ID with no special
    // characters.
    this.id = 'wage-graph';

    // Title to display above the plot.
    this.title = 'Annual wage and salary accruals per full-time equivalent employee in the United States from 2000 to 2021(in U.S. dollars)';

    // Names for each axis.
    this.xAxisLabel = 'Year';
    this.yAxisLabel = 'Wage in USD';

    var marginSize = 35;
    // Layout object to store all common plot layout parameters and
    // methods.
    this.layout = {
        marginSize: marginSize,

        // Locations of margin positions. Left and bottom have double margin
        // size due to axis and tick labels.
        leftMargin: marginSize * 2,
        rightMargin: width - marginSize,
        topMargin: marginSize,
        bottomMargin: height - marginSize * 2,
        pad: 10,

        plotWidth: function () {
            return this.rightMargin - this.leftMargin;
        },

        plotHeight: function() {
            return this.bottomMargin - this.topMargin;
        },

        // Boolean to enable/disable background grid.
        grid: true,

        // Number of axis tick labels to draw so that they are not drawn on
        // top of one another.
        numXTickLabels: 10,
        numYTickLabels: 8,
    };

    // Property to represent whether data has been loaded.
    this.loaded = false;

    // Preload the data. This function is called automatically by the
    // gallery when a visualisation is added.
    this.preload = function () {
        var self = this;
        this.data = loadTable(
            './data/us-wages/us-wages-2000-2021.csv', 'csv', 'header',
            // Callback function to set the value
            // this.loaded to true.
            function () {
                self.loaded = true;
            });

    };

    this.setup = function () {
        // Font sizes
        var defaultFontSize = 12;

        // Font defaults.
        textSize(defaultFontSize);
    };

    this.destroy = function () {
    };

    this.draw = function () {
        if (!this.loaded) {
            console.log('Data not yet loaded');
            return;
        }

        // Draw the title above the plot.
        this.drawTitle();

        // Draw x and y axis labels.
        drawAxisLabels(this.xAxisLabel,
            this.yAxisLabel,
            this.layout);

        // Draw year labels at the bottom of the plot.
        this.drawWageLabels();

        var barWidth = (this.layout.plotWidth() / this.data.getRowCount()) - this.layout.pad;

        for (var i = 0; i < this.data.getRowCount(); i++) {

            // Calculate the x position for each year.
            var barX = (barWidth * i) + this.layout.leftMargin + this.layout.pad + 10;

            // Create an object that stores data from the current row.
            var year = {
                // Convert strings to numbers.
                'year': this.data.getString(i, 'year'),
                'wage': this.data.getNum(i, 'wage'),
            };

            // Draw the year labels on the x-axis.
            fill(0);
            noStroke();
            textAlign('center', 'top');
            textSize(10);
            text(year.year, barX + (barWidth / 3), height - this.layout.pad * 4);

            // Draw the wage bar.
            textSize(12);
            fill(255, 0, 0);
            rect(barX,
                height - this.layout.pad * 4 - this.mapWageToHeight(year.wage),
                barWidth - this.layout.pad,
                this.mapWageToHeight(year.wage));
        }
    };

    // Map wage value to height of bar in pixels.
    this.mapWageToHeight = function(wage) {
        return map(wage, 0, 75000, 0, this.layout.plotHeight());
    };

    // Draw the title above the plot.
    this.drawTitle = function() {
        fill(0);
        noStroke();
        textAlign('center', 'center');

        text(this.title,
            (this.layout.plotWidth() / 2) + this.layout.leftMargin,
            this.layout.topMargin - (this.layout.marginSize / 2));
    };

    // Draw wage labels on the y-axis.
    this.drawWageLabels = function() {
        for (var i = 0; i <= this.layout.numYTickLabels; i++) {
            var wage = (75000 / this.layout.numYTickLabels) * i;
            var label = wage.toString();
            fill(0);
            noStroke();
            textAlign('right', 'center');
            text(label, this.layout.leftMargin - this.layout.pad,
                height - this.mapWageToHeight(wage) - this.layout.pad * 4);
        }
    };
}
