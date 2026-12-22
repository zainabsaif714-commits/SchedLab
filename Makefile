CXX = g++
CXXFLAGS = -Wall -Wextra -std=c++17 -g

TARGET = schedlab
API_TARGET = schedlab_api
PROCESS_TARGET = process_safety

all: $(TARGET) $(API_TARGET) $(PROCESS_TARGET)

$(TARGET): src/main.cpp src/database.h
	$(CXX) $(CXXFLAGS) src/main.cpp -o $(TARGET) -lsqlite3

$(API_TARGET): src/api_main.cpp
	$(CXX) $(CXXFLAGS) src/api_main.cpp -o $(API_TARGET)

$(PROCESS_TARGET): src/process_safety.cpp
	$(CXX) $(CXXFLAGS) src/process_safety.cpp -o $(PROCESS_TARGET)

process-safety-test: $(PROCESS_TARGET)
	@for i in $$(seq 1 20); do ./$(PROCESS_TARGET) || exit 1; done

valgrind-check: $(PROCESS_TARGET)
	valgrind --leak-check=full --show-leak-kinds=all --track-origins=yes --error-exitcode=1 ./$(PROCESS_TARGET)

clean:
	rm -f $(TARGET) $(API_TARGET) $(PROCESS_TARGET)

.PHONY: all clean process-safety-test valgrind-check
