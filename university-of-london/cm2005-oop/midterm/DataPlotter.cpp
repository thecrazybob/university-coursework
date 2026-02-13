#include <vector>
#include <string>
#include <iostream>
#include <iomanip>
#include "Candlestick.h"
#include "OrderBook.h"
#include "DataPlotter.h"

void DataPlotter::plotCandlesticks(const std::vector<Candlestick>& candlesticks) {
    // Define the constants
    const int plotHeight = 10;
    const int plotWidth = 5;
    const std::string greenPipe = "\033[92m|\033[0m";
    const std::string redPipe = "\033[31m|\033[0m";
    const std::string greenBody = "\033[92m█\033[0m"; // Green color
    const std::string redBody = "\033[31m█\033[0m";   // Red color

    // Find the min and max for the y-axis scaling
    double minPrice = std::numeric_limits<double>::max();
    double maxPrice = std::numeric_limits<double>::min();
    for (const auto& candle : candlesticks) {
        if (candle.getLow() < minPrice) minPrice = candle.getLow();
        if (candle.getHigh() > maxPrice) maxPrice = candle.getHigh();
    }
    double priceRange = maxPrice - minPrice;

    // Add a margin to the min and max prices
    double margin = priceRange * 0.3; // 10% margin
    minPrice -= margin;
    maxPrice += margin;
    priceRange = maxPrice - minPrice;

    // Plot each candlestick
    for (int row = plotHeight; row >= 0; --row) {
        // Print the price axis on the left
        double priceLevel = minPrice + (priceRange * row / plotHeight);
        std::cout << std::fixed << std::setprecision(4) << std::setw(7) << priceLevel << " |   ";

        // Loop over the candlesticks
        for (size_t i = 0; i < candlesticks.size(); ++i) {
            // Get the candlestick properties
            const auto& candle = candlesticks[i];
            double open = candle.getOpen();
            double close = candle.getClose();
            double high = candle.getHigh();
            double low = candle.getLow();

            // Calculate the positions on the plot
            int openPos = static_cast<int>((open - minPrice) / priceRange * plotHeight);
            int closePos = static_cast<int>((close - minPrice) / priceRange * plotHeight);
            int highPos = static_cast<int>((high - minPrice) / priceRange * plotHeight);
            int lowPos = static_cast<int>((low - minPrice) / priceRange * plotHeight);

            // Plot the candlestick
            if (row <= highPos && row > std::max(openPos, closePos)) {
                std::cout << (open > close ? redPipe : greenPipe);
            } else if ((row >= closePos && row <= openPos) || (row >= openPos && row <= closePos)) {
                std::cout << (open > close ? redBody : greenBody);
            } else if (row < std::min(openPos, closePos) && row >= lowPos) {
                std::cout << (open > close ? redPipe : greenPipe);
            } else {
                std::cout << " ";
            }

            for (int col = 0; col < plotWidth; ++col) {
                std::cout << " ";
            }
        }
        std::cout << std::endl; // Move this line outside the inner loop
    }

    // Print the time axis below the plot
    std::cout << std::setw(12) << " ";
    for (const auto& candle : candlesticks) {
        std::string date = candle.getDate();
        // Extract the hour and minute from the timestamp
        std::string time = date.substr(11, 5);
        std::cout << std::setw(plotWidth) << std::left << time << " ";
    }
    std::cout << std::endl;
}

void DataPlotter::plotVolumeGraph(OrderBook& orderBook, const std::string& selectedProduct, const OrderBookType& selectedType) {
    // Calculate the plot height and width
    int plotHeight = 10;
    int plotWidth = 2;
    int barThickness = 5;
    int maxBars = 10;

    // For each time, calculate total volume and store it
    std::vector<double> totalVolumes;
    std::vector<std::string> times;

    // Get the earliest time
    std::string currentTime = orderBook.getEarliestTime();

    // Loop through 10 times / maxBars
    for (int t = 0; t < maxBars; t++) {
        // Initialize the total volume
        double totalVolume = 0.0;

        // Get the orders for the selected product and order type
        std::vector<OrderBookEntry> orders = orderBook.getOrders(selectedType, selectedProduct, currentTime);

        // Compute the total volume
        for (const OrderBookEntry& entry : orders) {
            totalVolume += entry.amount;
        }

        // Add the total volume and time to the vectors
        totalVolumes.push_back(totalVolume);
        times.push_back(currentTime);

        // Update the current time
        currentTime = orderBook.getNextTime(currentTime);
    }

    // Find the max volume for the y-axis scaling
    double maxVolume = *std::max_element(totalVolumes.begin(), totalVolumes.end());

    // Loop through the plot rows
    for (int row = plotHeight; row >= 0; --row) {
        // Print the volume axis on the left
        double volumeLevel = maxVolume * row / plotHeight;
        std::cout << std::fixed << std::setprecision(2) << std::setw(10) << volumeLevel << " | ";

        // Print the volume bars
        for (size_t i = 0; i < totalVolumes.size(); ++i) {
            double volume = totalVolumes[i];

            // Calculate the position on the plot
            int volumePos = static_cast<int>(volume / maxVolume * plotHeight);

            // Print the volume bar using box characters
            if (row <= volumePos) {
                for (int thickness = 0; thickness < barThickness; ++thickness) {
                    std::cout << "█";
                }
            } else {
                for (int thickness = 0; thickness < barThickness; ++thickness) {
                    std::cout << " ";
                }
            }

            for (int col = 0; col < plotWidth; ++col) {
                std::cout << " ";
            }
        }
        std::cout << std::endl;
    }

    // Print the time axis below the plot
    std::cout << std::setw(13) << " ";
    for (const auto& time : times) {
        std::string timeStr = time.substr(11, 5); // Extract the hour and minute
        std::cout << std::setw(plotWidth * barThickness * 0.6) << std::left << timeStr << " ";
    }
    std::cout << std::endl;
}
