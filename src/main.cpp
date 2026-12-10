
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

class Process {
public:
    int pid;
    int arrivalTime;
    int burstTime;
    int completionTime;
    int turnaroundTime;
    int waitingTime;
    int startTime;
    int responseTime;
};

// Calculates turnaround, waiting and response time for one process.
// startTime and completionTime must be set first.
void calculateMetrics(Process &p) {
    p.turnaroundTime = p.completionTime - p.arrivalTime;
    p.waitingTime = p.turnaroundTime - p.burstTime;
    p.responseTime = p.startTime - p.arrivalTime;
}

int main() {
    int n;

    cout << "Enter number of processes: ";
    cin >> n;

    if (n <= 0) {
        cout << "Invalid number of processes!" << endl;
        return 1;
    }

    vector<Process> processes(n);

    for (int i = 0; i < n; i++) {
        processes[i].pid = i + 1;

        cout << "\nEnter arrival time for Process " << i + 1 << ": ";
        cin >> processes[i].arrivalTime;

        cout << "Enter burst time for Process " << i + 1 << ": ";
        cin >> processes[i].burstTime;

        if (processes[i].arrivalTime < 0 || processes[i].burstTime <= 0) {
            cout << "Invalid process details!" << endl;
            return 1;
        }
    }

    sort(processes.begin(), processes.end(), [](Process a, Process b) {
        return a.arrivalTime < b.arrivalTime;
    });

    int currentTime = 0;
    int totalWaitingTime = 0;
    int totalTurnaroundTime = 0;
    int totalResponseTime = 0;

    cout << "\nFCFS Scheduling Results\n";

    cout << "\nGantt Chart:\n";

    for (int i = 0; i < n; i++) {
        if (currentTime < processes[i].arrivalTime) {
            currentTime = processes[i].arrivalTime;
        }

        cout << "| P" << processes[i].pid << " ";

        processes[i].startTime = currentTime;
        currentTime += processes[i].burstTime;

        processes[i].completionTime = currentTime;
        calculateMetrics(processes[i]);

        totalWaitingTime += processes[i].waitingTime;
        totalTurnaroundTime += processes[i].turnaroundTime;
        totalResponseTime += processes[i].responseTime;
    }

    cout << "|\n";

    currentTime = 0;
    cout << "0";

    for (int i = 0; i < n; i++) {
        if (currentTime < processes[i].arrivalTime) {
            currentTime = processes[i].arrivalTime;
            cout << "    " << currentTime;
        }

        currentTime += processes[i].burstTime;
        cout << "    " << currentTime;
    }

    cout << "\n\nProcess\tAT\tBT\tCT\tTAT\tWT\tRT\n";

    for (int i = 0; i < n; i++) {
        cout << "P" << processes[i].pid << "\t"
             << processes[i].arrivalTime << "\t"
             << processes[i].burstTime << "\t"
             << processes[i].completionTime << "\t"
             << processes[i].turnaroundTime << "\t"
             << processes[i].waitingTime << "\t"
             << processes[i].responseTime << endl;
    }

    cout << "\nAverage Waiting Time: "
         << (float)totalWaitingTime / n;

    cout << "\nAverage Turnaround Time: "
         << (float)totalTurnaroundTime / n;

    cout << "\nAverage Response Time: "
         << (float)totalResponseTime / n << endl;

    return 0;
}
