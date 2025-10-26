//+------------------------------------------------------------------+
//|                                                    WebhookEA.mq5 |
//|                                  TradingView Webhook Integration |
//+------------------------------------------------------------------+
#property copyright "TradingView MT5 Bridge"
#property version   "2.00"
#property description "Automatically executes BUY/SELL orders from TradingView webhooks"

#include <Trade\Trade.mqh>

input string API_KEY = "513b91b5-ec32-4ea2-9fc6-2154b8130e2d"; // Your API key
input string SERVER_URL = "http://localhost:3001"; // Server URL
input int CHECK_INTERVAL = 3; // Check every 3 seconds
input double DEFAULT_LOTS = 0.1;
input int SLIPPAGE = 10; // Price slippage in points
input bool ENABLE_AUTO_TRADING = true;
input bool SHOW_TRADE_LOGS = true;

CTrade trade;
datetime lastCheck = 0;
int totalTrades = 0;

//+------------------------------------------------------------------+
//| Expert initialization function                                   |
//+------------------------------------------------------------------+
int OnInit()
{
    Print("🚀 TradingView Webhook EA Started");
    Print("📡 Server URL: ", SERVER_URL);
    Print("🔑 API Key: ", StringSubstr(API_KEY, 0, 8), "...");
    Print("⏱️  Check Interval: ", CHECK_INTERVAL, " seconds");
    Print("💰 Default Lots: ", DEFAULT_LOTS);
    
    if(!ENABLE_AUTO_TRADING) {
        Print("⚠️  AUTO TRADING DISABLED - Enable in inputs");
    }
    
    // Configure trade settings
    trade.SetExpertMagicNumber(12345);
    trade.SetDeviationInPoints(SLIPPAGE);
    trade.SetTypeFilling(ORDER_FILLING_FOK);
    
    EventSetTimer(CHECK_INTERVAL);
    Print("✅ EA Initialization Complete - Ready for signals!");
    return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Expert deinitialization function                               |
//+------------------------------------------------------------------+
void OnDeinit(const int reason)
{
    EventKillTimer();
    Print("TradingView Webhook EA Stopped");
}

//+------------------------------------------------------------------+
//| Timer function                                                   |
//+------------------------------------------------------------------+
void OnTimer()
{
    CheckForNewSignals();
}

//+------------------------------------------------------------------+
//| Check for new trading signals                                   |
//+------------------------------------------------------------------+
void CheckForNewSignals()
{
    string url = SERVER_URL + "/api/signals?apiKey=" + API_KEY;
    string headers = "Content-Type: application/json\r\n";
    
    char data[];
    char result[];
    string result_headers;
    
    int timeout = 5000; // 5 seconds
    
    int res = WebRequest("GET", url, headers, timeout, data, result, result_headers);
    
    if(res == 200)
    {
        string response = CharArrayToString(result);
        ProcessSignals(response);
    }
    else
    {
        Print("Error fetching signals: ", res);
    }
}

//+------------------------------------------------------------------+
//| Process received signals                                         |
//+------------------------------------------------------------------+
void ProcessSignals(string jsonResponse)
{
    // Simple JSON parsing for signals array
    if(StringFind(jsonResponse, "\"signals\":[]") >= 0)
    {
        return; // No signals
    }
    
    // Extract signal data (simplified parsing)
    int start = StringFind(jsonResponse, "\"signals\":[");
    if(start < 0) return;
    
    start = StringFind(jsonResponse, "{", start);
    while(start >= 0)
    {
        int end = StringFind(jsonResponse, "}", start);
        if(end < 0) break;
        
        string signalJson = StringSubstr(jsonResponse, start, end - start + 1);
        ProcessSingleSignal(signalJson);
        
        start = StringFind(jsonResponse, "{", end);
    }
}

//+------------------------------------------------------------------+
//| Process a single signal                                          |
//+------------------------------------------------------------------+
void ProcessSingleSignal(string signalJson)
{
    string signalId = ExtractJsonValue(signalJson, "_id");
    string action = ExtractJsonValue(signalJson, "action");
    string symbol = ExtractJsonValue(signalJson, "symbol");
    string lotsStr = ExtractJsonValue(signalJson, "lots");
    
    if(signalId == "" || action == "" || symbol == "" || lotsStr == "")
    {
        Print("❌ Invalid signal data: ", signalJson);
        return;
    }
    
    if(!ENABLE_AUTO_TRADING) {
        Print("⚠️  Signal received but auto trading disabled: ", action, " ", symbol);
        return;
    }
    
    double lots = StringToDouble(lotsStr);
    if(lots <= 0) lots = DEFAULT_LOTS;
    
    // Validate symbol
    if(!SymbolSelect(symbol, true)) {
        Print("❌ Symbol not available: ", symbol);
        return;
    }
    
    // Execute trade
    bool success = false;
    string tradeType = "";
    
    if(action == "buy")
    {
        success = trade.Buy(lots, symbol);
        tradeType = "BUY";
    }
    else if(action == "sell")
    {
        success = trade.Sell(lots, symbol);
        tradeType = "SELL";
    }
    else
    {
        Print("❌ Invalid action: ", action);
        return;
    }
    
    if(success)
    {
        totalTrades++;
        double price = (action == "buy") ? SymbolInfoDouble(symbol, SYMBOL_ASK) : SymbolInfoDouble(symbol, SYMBOL_BID);
        
        if(SHOW_TRADE_LOGS) {
            Print("✅ TRADE EXECUTED #", totalTrades);
            Print("   Type: ", tradeType);
            Print("   Symbol: ", symbol);
            Print("   Lots: ", lots);
            Print("   Price: ", price);
            Print("   Ticket: ", trade.ResultOrder());
        }
        
        MarkSignalProcessed(signalId);
    }
    else
    {
        Print("❌ TRADE FAILED: ", tradeType, " ", symbol);
        Print("   Error Code: ", trade.ResultRetcode());
        Print("   Error Description: ", trade.ResultRetcodeDescription());
        Print("   Lots: ", lots);
    }
}

//+------------------------------------------------------------------+
//| Mark signal as processed                                         |
//+------------------------------------------------------------------+
void MarkSignalProcessed(string signalId)
{
    string url = SERVER_URL + "/api/signals/" + signalId + "/processed";
    string headers = "Content-Type: application/json\r\n";
    
    string postData = "{\"apiKey\":\"" + API_KEY + "\"}";
    char data[];
    StringToCharArray(postData, data, 0, StringLen(postData));
    
    char result[];
    string result_headers;
    
    int timeout = 5000;
    int res = WebRequest("PUT", url, headers, timeout, data, result, result_headers);
    
    if(res == 200)
    {
        Print("Signal marked as processed: ", signalId);
    }
    else
    {
        Print("Error marking signal as processed: ", res);
    }
}

//+------------------------------------------------------------------+
//| Extract value from JSON string                                   |
//+------------------------------------------------------------------+
string ExtractJsonValue(string json, string key)
{
    string searchKey = "\"" + key + "\":";
    int start = StringFind(json, searchKey);
    if(start < 0) return "";
    
    start += StringLen(searchKey);
    
    // Skip whitespace
    while(start < StringLen(json) && (StringGetCharacter(json, start) == ' ' || StringGetCharacter(json, start) == '\t'))
        start++;
    
    if(start >= StringLen(json)) return "";
    
    int end = start;
    bool inQuotes = false;
    
    if(StringGetCharacter(json, start) == '"')
    {
        inQuotes = true;
        start++; // Skip opening quote
        end = start;
        
        while(end < StringLen(json) && StringGetCharacter(json, end) != '"')
            end++;
    }
    else
    {
        while(end < StringLen(json) && 
              StringGetCharacter(json, end) != ',' && 
              StringGetCharacter(json, end) != '}' &&
              StringGetCharacter(json, end) != ' ')
            end++;
    }
    
    if(end <= start) return "";
    
    return StringSubstr(json, start, end - start);
}