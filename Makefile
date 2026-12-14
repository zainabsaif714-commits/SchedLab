CXX = g++
CXXFLAGS = -Wall -std=c++17

TARGET = schedlab
API_TARGET = schedlab_api

all: $(TARGET) $(API_TARGET)

$(TARGET): src/main.cpp src/database.h
	$(CXX) $(CXXFLAGS) src/main.cpp -o $(TARGET) -lsqlite3

$(API_TARGET): src/api_main.cpp
	$(CXX) $(CXXFLAGS) src/api_main.cpp -o $(API_TARGET)

clean:
	rm -f $(TARGET) $(API_TARGET)

.PHONY: all clean
