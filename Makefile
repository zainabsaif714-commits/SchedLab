
CXX = g++
CXXFLAGS = -Wall -std=c++17
TARGET = schedlab
SOURCE = src/main.cpp

all: $(TARGET)

$(TARGET): $(SOURCE) src/database.h
	$(CXX) $(CXXFLAGS) $(SOURCE) -o $(TARGET) -lsqlite3

clean:
	rm -f $(TARGET)
