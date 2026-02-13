function PopulationDensity() {
    // Name for the visualisation to appear in the menu bar.
    this.name = 'Population Density of emirates in the UAE';

    // Each visualisation must have a unique ID with no special
    // characters.
    this.id = 'population-density';

    // Title to display above the plot.
    this.title = 'Population Density of emirates in the UAE in 2021';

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

        // Boolean to enable/disable background grid.
        grid: true,
    };

    // Property to represent whether data has been loaded.
    this.loaded = false;

    // Preload the data. This function is called automatically by the
    // gallery when a visualisation is added.
    this.preload = function () {
        var self = this;
        this.data = loadTable(
            './data/population-density/uae-emirates-population-density.csv', 'csv', 'header',
            // Callback function to set the value
            // this.loaded to true.
            function () {
                self.loaded = true;
            });

        this.svg = loadSVG('./data/population-density/uae-map.svg');
    };

    this.setup = function () {
        // Font sizes
        var defaultFontSize = 12;

        // Font defaults.
        textSize(defaultFontSize);

        noLoop();

        c = createCanvas(1024, 576, SVG);
        c.parent('app');
    };

    this.destroy = function () {
        // Destroy SVG element.
        this.svg.remove();
    }

    this.draw = function () {
        if (!this.loaded) {
            console.log('Data not yet loaded');
            return;
        }

        // Draw the title above the plot.
        this.drawTitle();

        // Draw the map
        this.drawMap();
    };

    // Draw the title above the plot.
    this.drawTitle = function () {
        // Title
        fill(0);
        noStroke();
        textAlign(LEFT, TOP);
        textSize(18);
        text(this.title, this.layout.leftMargin, 10);
    }

    this.drawMap = function() {
        var self = this;

        // Get all the path elements with a name attribute
        var emiratePaths = this.svg.elt.querySelectorAll('path[name]');

        // Loop through each path element and set its fill color based on the population density
        Array.from(emiratePaths).forEach(function (pathElement) {
            var emirateName = pathElement.getAttribute('name');
            var emirateDensity = self.data.findRow(emirateName, 'emirate').getNum('population_density');
            pathElement.style.fill = self.getDensityColor(emirateDensity);
        });

        // Draw the legend
        this.drawLegend();

        // Draw legend for emirates
        this.drawEmirateLegend();

        // Draw the SVG
        image(this.svg, 0, 0, width, height);
    };

    // Draw the legend
    this.drawLegend = function () {
        // Title for this legend
        var title = 'Density (people/km2)';
        var titleX = this.layout.leftMargin;
        var titleY = this.layout.topMargin;
        var titleFontSize = 12;
        var titleFontColor = '#000000';

        // Draw the title
        fill(titleFontColor);
        noStroke();
        textAlign(LEFT, TOP);
        textSize(titleFontSize);
        text(title, titleX, titleY);

        // Create labels for each density color and emirate
        var densityColors = [
            { color: '#BD0026', density: '500-999' },
            { color: '#E31A1C', density: '200-499' },
            { color: '#FC4E2A', density: '100-199' },
            { color: '#FD8D3C', density: '50-99' },
            { color: '#FEB24C', density: '20-49' },
        ];

        // Draw the labels
        var labelX = this.layout.leftMargin;
        var labelY = this.layout.topMargin + 20;
        var labelWidth = 100;
        var labelHeight = 23;
        var labelMargin = 5;
        var labelFontSize = 12;
        var labelFontColor = '#000000';
        var labelBackgroundColor = '#ffffff';
        var labelStrokeColor = '#000000';
        var labelStrokeWeight = 1;

        // Draw the labels
        densityColors.forEach(function (densityColor) {
            // Draw the background
            fill(labelBackgroundColor);
            stroke(labelStrokeColor);
            strokeWeight(labelStrokeWeight);
            rect(labelX, labelY, labelWidth, labelHeight);

            // Draw the color swatch
            fill(densityColor.color);
            noStroke();
            rect(labelX + labelMargin, labelY + labelMargin, labelHeight - labelMargin * 2, labelHeight - labelMargin * 2);

            // Draw the text
            fill(labelFontColor);
            noStroke();
            textAlign(LEFT, TOP);
            textSize(labelFontSize);
            text(densityColor.density, labelX + labelHeight + labelMargin * 2, labelY + labelMargin);

            // Move to the next label
            labelY += labelHeight + labelMargin;
        });
    }

    // Draw legend for emirates
    this.drawEmirateLegend = function () {

        // Title for this legend
        var title = 'Emirate';
        var titleX = this.layout.leftMargin + 130;
        var titleY = this.layout.topMargin;
        var titleFontSize = 12;
        var titleFontColor = '#000000';

        // Draw the title
        fill(titleFontColor);
        noStroke();
        textAlign(LEFT, TOP);
        textSize(titleFontSize);
        text(title, titleX, titleY);


        // Draw ordered list of emirates labels
        var labelX = this.layout.leftMargin;
        var labelWidth = 120;
        var labelHeight = 23;
        var labelMargin = 5;
        var labelFontSize = 12;
        var labelFontColor = '#000000';
        var labelBackgroundColor = '#ffffff';
        var labelStrokeColor = '#000000';
        var labelStrokeWeight = 1;

        var emirateNames = this.data.getColumn('emirate');
        var emirateLabelX = labelX + labelWidth + labelMargin * 2;
        var emirateLabelY = this.layout.topMargin + 20;
        var emirateLabelFontSize = 12;
        var emirateLabelFontColor = '#000000';
        var emirateLabelBackgroundColor = '#ffffff';
        var emirateLabelStrokeColor = '#000000';
        var emirateLabelStrokeWeight = 1;

        // Draw the labels
        emirateNames.forEach(function (emirateName, index) {
            // Draw the background
            fill(emirateLabelBackgroundColor);
            stroke(emirateLabelStrokeColor);
            strokeWeight(emirateLabelStrokeWeight);
            rect(emirateLabelX, emirateLabelY, labelWidth, labelHeight);

            // Draw the text
            fill(emirateLabelFontColor);
            noStroke();
            textAlign(LEFT, TOP);
            textSize(emirateLabelFontSize);
            text((index+1) + '. ' + emirateName, emirateLabelX + labelMargin, emirateLabelY + labelMargin);

            // Move to the next label
            emirateLabelY += labelHeight + labelMargin;
        }   );
    }

    // Helper method to get the fill color based on population density
    this.getDensityColor = function (density) {
        const densityColors = [
            { threshold: 500, color: '#BD0026' },
            { threshold: 200, color: '#E31A1C' },
            { threshold: 100, color: '#FC4E2A' },
            { threshold: 50, color: '#FD8D3C' },
            { threshold: 20, color: '#FEB24C' },
        ];

        const matchedColor = densityColors.find((color) => density >= color.threshold);
        return matchedColor.color;
    };
}
