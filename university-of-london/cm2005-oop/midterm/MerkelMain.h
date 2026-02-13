#pragma once

#include <vector>
#include "OrderBookEntry.h"
#include "OrderBook.h"
#include "Wallet.h"

class MerkelMain
{
    public:
        MerkelMain();
        /** Call this to start the sim */
        void init();
    private:
        void printMenu();
        void printHelp();
        void printMarketStats();
        void enterAsk();
        void enterBid();
        void printWallet();
        void gotoNextTimeframe();
        void computeAndPlotCandlestickData(const std::string &selectedProduct, const OrderBookType &selectedType);
        void generateVolumeGraph(const std::string &selectedProduct, const OrderBookType &selectedType);
        int getUserOption();
        std::pair<std::string, OrderBookType> promptUserForProductAndOrderType();
        void processUserOption(int userOption);

        std::string currentTime;

        // OrderBook orderBook{"20200317.csv"};
        OrderBook orderBook{"20200601.csv"};
        Wallet wallet;

};
