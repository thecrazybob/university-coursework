#include "Candlestick.h"

std::string Candlestick::getDate() const {
    return date;
}

double Candlestick::getOpen() const {
    return open;
}

double Candlestick::getClose() const {
    return close;
}

double Candlestick::getHigh() const {
    return high;
}

double Candlestick::getLow() const {
    return low;
}
