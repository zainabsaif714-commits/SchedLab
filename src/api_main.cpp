#include <iostream>
#include <vector>
#include <algorithm>
#include <iomanip>
using namespace std;

class Process {
public:
    int pid;
    int arrivalTime;
    int burstTime;
    int completionTime;
    int turnaroundTime;
    int waitingTime;
    int responseTime;
};

struct Slot {
    int pid;
    int start;
    int end;
};

int main() {
    string algorithm;
    int n;

    cin >> algorithm;
    cin >> n;

    if (n <= 0 || n > 100) {
        cout << "{\"error\":\"Invalid process count\"}";
        return 1;
    }

    vector<Process> processes(n);
    vector<Slot> gantt;

    for (int i = 0; i < n; i++) {
        cin >> processes[i].pid
            >> processes[i].arrivalTime
            >> processes[i].burstTime;

        if (processes[i].arrivalTime < 0 ||
            processes[i].burstTime <= 0) {
            cout << "{\"error\":\"Invalid process details\"}";
            return 1;
        }
    }

    if (algorithm != "FCFS") {
        cout << "{\"error\":\"Algorithm not supported yet\"}";
        return 1;
    }

    stable_sort(processes.begin(), processes.end(),
        [](const Process& a, const Process& b) {
            return a.arrivalTime < b.arrivalTime;
        });

    int time = 0;

    for (auto& p : processes) {
        if (time < p.arrivalTime) {
            gantt.push_back({0, time, p.arrivalTime});
            time = p.arrivalTime;
        }

        int start = time;
        time += p.burstTime;

        p.completionTime = time;
        p.turnaroundTime = time - p.arrivalTime;
        p.waitingTime = p.turnaroundTime - p.burstTime;
        p.responseTime = start - p.arrivalTime;

        gantt.push_back({p.pid, start, time});
    }

    double totalWT = 0;
    double totalTAT = 0;
    double totalRT = 0;

    cout << fixed << setprecision(2);

    cout << "{\"algorithm\":\"FCFS\",\"processes\":[";

    for (int i = 0; i < n; i++) {
        auto& p = processes[i];

        totalWT += p.waitingTime;
        totalTAT += p.turnaroundTime;
        totalRT += p.responseTime;

        if (i > 0) cout << ",";

        cout << "{"
             << "\"pid\":" << p.pid << ","
             << "\"arrival_time\":" << p.arrivalTime << ","
             << "\"burst_time\":" << p.burstTime << ","
             << "\"completion_time\":" << p.completionTime << ","
             << "\"turnaround_time\":" << p.turnaroundTime << ","
             << "\"waiting_time\":" << p.waitingTime << ","
             << "\"response_time\":" << p.responseTime
             << "}";
    }

    cout << "],\"gantt_chart\":[";

    for (size_t i = 0; i < gantt.size(); i++) {
        if (i > 0) cout << ",";

        cout << "{"
             << "\"pid\":" << gantt[i].pid << ","
             << "\"start\":" << gantt[i].start << ","
             << "\"end\":" << gantt[i].end
             << "}";
    }

    cout << "],\"averages\":{"
         << "\"waiting_time\":" << totalWT / n << ","
         << "\"turnaround_time\":" << totalTAT / n << ","
         << "\"response_time\":" << totalRT / n
         << "}}";

    return 0;
}

