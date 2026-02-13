#pragma once

#include <string>

class Candlestick {
public:
    Candlestick(double open, double close, double high, double low, const std::string &date): open(open), close(close), high(high), low(low), date(date) {}
    std::string getDate() const;
    double getOpen() const;
    double getClose() const;
    double getHigh() const;
    double getLow() const;

private:
    double open;
    double close;
    double high;
    double low;
    std::string date;
};
