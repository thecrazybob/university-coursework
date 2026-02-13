#pragma once

#include <vector>
#include <string>
#include <iostream>
#include "Candlestick.h"
#include "OrderBook.h"

class CandlestickData {
public:
    static std::vector<Candlestick> generateCandlesticks(OrderBook& orderBook, OrderBookType orderType, const std::string& selectedProduct);
};
