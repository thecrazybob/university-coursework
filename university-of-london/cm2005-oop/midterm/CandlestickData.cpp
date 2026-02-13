#include "CandlestickData.h"

std::vector<Candlestick> CandlestickData::generateCandlesticks(OrderBook& orderBook, OrderBookType selectedOrderType, const std::string& selectedProduct) {
    std::vector<Candlestick> candlesticks;

    // Get the earliest time in the order book
    std::string time = orderBook.getEarliestTime();

    // Initialize the open price
    double openPrice = 0.0;

    for (int i = 0; i < 10; i++) {
        // Get the orders for the selected product and order type
        std::vector<OrderBookEntry> orders = orderBook.getOrders(selectedOrderType, selectedProduct, time);

        double totalValue = 0.0;
        double totalPrice = 0.0;
        double highPrice = OrderBook::getHighPrice(orders);
        double lowPrice = OrderBook::getLowPrice(orders);

        // Compute the total value and total price
        for (const OrderBookEntry& entry : orders) {
            totalValue += entry.price * entry.amount;
            totalPrice += entry.amount;
        }

        // Compute the close price
        double closePrice = (totalPrice != 0.0) ? (totalValue / totalPrice) : 0.0;

        // Create a candlestick object
        Candlestick candlestick(openPrice, closePrice, highPrice, lowPrice, time);

        // Add the candlestick to the vector
        candlesticks.push_back(candlestick);

        // Print the candlestick properties
        std::cout << "Candlestick Properties:" << std::endl;
        std::cout << "Open Price: " << candlestick.getOpen() << std::endl;
        std::cout << "Close Price: " << candlestick.getClose() << std::endl;
        std::cout << "High Price: " << candlestick.getHigh() << std::endl;
        std::cout << "Low Price: " << candlestick.getLow() << std::endl;
        std::cout << "Time: " << candlestick.getDate() << std::endl;
        std::cout << "-----------------------------------" << std::endl << std::endl;

        // Update the open price
        openPrice = closePrice;

        // Update the current time
        time = orderBook.getNextTime(time);
    }

    return candlesticks;
}
