#pragma once

#include "OrderBook.h"
#include "Candlestick.h"

class DataPlotter {
public:
    static void plotCandlesticks(const std::vector<Candlestick> &candlesticks);
    static void plotVolumeGraph(OrderBook &orderBook, const std::string &selectedProduct, const OrderBookType &selectedType);
};
