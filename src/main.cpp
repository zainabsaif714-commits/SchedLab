#include <iostream>
#include <vector>
#include <algorithm>
#include <deque>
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

#include "database.h"

struct Slot {
    int pid;
    int start;
    int end;
};

void fcfs(vector<Process>& p, vector<Slot>& gantt) {
    stable_sort(p.begin(), p.end(), [](Process a, Process b) {
        return a.arrivalTime < b.arrivalTime;
    });

    int time = 0;

    for (auto& x : p) {
        if (time < x.arrivalTime) {
            gantt.push_back({0, time, x.arrivalTime});
            time = x.arrivalTime;
        }

        gantt.push_back({x.pid, time, time + x.burstTime});
        time += x.burstTime;
        x.completionTime = time;
    }
}

void sjf(vector<Process>& p, vector<Slot>& gantt) {
    int n = p.size();
    vector<bool> done(n, false);
    int time = 0;
    int completed = 0;

    while (completed < n) {
        int selected = -1;

        for (int i = 0; i < n; i++) {
            if (!done[i] && p[i].arrivalTime <= time) {
                if (selected == -1 ||
                    p[i].burstTime < p[selected].burstTime ||
                    (p[i].burstTime == p[selected].burstTime &&
                     p[i].arrivalTime < p[selected].arrivalTime)) {
                    selected = i;
                }
            }
        }

        if (selected == -1) {
            int next = -1;

            for (int i = 0; i < n; i++) {
                if (!done[i] &&
                    (next == -1 || p[i].arrivalTime < next)) {
                    next = p[i].arrivalTime;
                }
            }

            gantt.push_back({0, time, next});
            time = next;
            continue;
        }

        int start = time;
        time += p[selected].burstTime;

        gantt.push_back({p[selected].pid, start, time});

        p[selected].completionTime = time;
        done[selected] = true;
        completed++;
    }
}

void mlfq(vector<Process>& p, vector<Slot>& gantt) {
    int n = p.size();

    stable_sort(p.begin(), p.end(), [](Process a, Process b) {
        return a.arrivalTime < b.arrivalTime;
    });

    deque<int> q[3];
    vector<int> remaining(n);
    vector<int> used(n, 0);

    int quantum[3] = {2, 4, 0};

    for (int i = 0; i < n; i++) {
        remaining[i] = p[i].burstTime;
    }

    int time = 0;
    int completed = 0;
    int next = 0;

    while (completed < n) {

        while (next < n && p[next].arrivalTime <= time) {
            q[0].push_back(next);
            next++;
        }

        int level = -1;

        for (int i = 0; i < 3; i++) {
            if (!q[i].empty()) {
                level = i;
                break;
            }
        }

        if (level == -1) {
            gantt.push_back({0, time, p[next].arrivalTime});
            time = p[next].arrivalTime;
            continue;
        }

        int i = q[level].front();
        q[level].pop_front();

        int run = remaining[i];

        if (level < 2) {
            run = min(run, quantum[level] - used[i]);
        }

        // New arrivals preempt lower-priority queues.
        if (level > 0 && next < n) {
            run = min(run, p[next].arrivalTime - time);
        }

        gantt.push_back({p[i].pid, time, time + run});

        time += run;
        remaining[i] -= run;
        used[i] += run;

        while (next < n && p[next].arrivalTime <= time) {
            q[0].push_back(next);
            next++;
        }

        if (remaining[i] == 0) {
            p[i].completionTime = time;
            completed++;
        }
        else if (level < 2 && used[i] == quantum[level]) {
            used[i] = 0;
            q[level + 1].push_back(i);
        }
        else {
            q[level].push_front(i);
        }
    }
}

// Response time = first time the process gets the CPU - arrival time.
int responseTimeOf(const Process& p, const vector<Slot>& gantt) {
    for (const auto& s : gantt) {
        if (s.pid == p.pid) {
            return s.start - p.arrivalTime;
        }
    }
    return 0;
}

void displayResults(vector<Process>& p, vector<Slot>& gantt) {
    double totalWT = 0;
    double totalTAT = 0;
    double totalRT = 0;

    cout << "\nGantt Chart:\n";

    for (auto s : gantt) {
        if (s.pid == 0) {
            cout << "| Idle ";
        } else {
            cout << "| P" << s.pid << " ";
        }
    }

    cout << "|\n";

    for (auto s : gantt) {
        cout << s.start << "     ";
    }

    if (!gantt.empty()) {
        cout << gantt.back().end;
    }

    sort(p.begin(), p.end(), [](Process a, Process b) {
        return a.pid < b.pid;
    });

    cout << "\n\nProcess\tAT\tBT\tCT\tTAT\tWT\tRT\n";

    for (auto& x : p) {
        x.turnaroundTime = x.completionTime - x.arrivalTime;
        x.waitingTime = x.turnaroundTime - x.burstTime;

        x.responseTime = responseTimeOf(x, gantt);

        totalWT += x.waitingTime;
        totalTAT += x.turnaroundTime;
        totalRT += x.responseTime;

        cout << "P" << x.pid << "\t"
             << x.arrivalTime << "\t"
             << x.burstTime << "\t"
             << x.completionTime << "\t"
             << x.turnaroundTime << "\t"
             << x.waitingTime << "\t"
             << x.responseTime << endl;
    }

    cout << "\nAverage Waiting Time: "
         << totalWT / p.size();

    cout << "\nAverage Turnaround Time: "
         << totalTAT / p.size();

    cout << "\nAverage Response Time: "
         << totalRT / p.size() << endl;
}

int main() {
    int choice;

    while (true) {
        cout << "\nCPU Scheduling Simulator\n";
        cout << "1. FCFS\n";
        cout << "2. SJF Non-Preemptive\n";
        cout << "3. MLFQ\n";
        cout << "4. Exit\n";
        cout << "Enter choice: ";

        if (!(cin >> choice)) {
            return 1;
        }

        if (choice == 4) {
            break;
        }

        if (choice < 1 || choice > 3) {
            cout << "Invalid choice!\n";
            continue;
        }

        int source;

        cout << "\n1. Enter new processes\n";
        cout << "2. Load saved scenario\n";
        cout << "Enter choice: ";

        if (!(cin >> source)) {
            return 1;
        }

        vector<Process> processes;
        vector<Slot> gantt;

        if (source == 2) {
            string name;
            cout << "Enter scenario name: ";
            getline(cin >> ws, name);
            processes = loadScenario(name);

            if (processes.empty()) {
                cout << "Scenario not found!\n";
                continue;
            }
        }
        else if (source == 1) {
            int n;

            cout << "Enter number of processes: ";

            if (!(cin >> n) || n <= 0) {
                cout << "Invalid number of processes!\n";
                return 1;
            }

            processes.resize(n);

            for (int i = 0; i < n; i++) {
                processes[i].pid = i + 1;

                cout << "\nEnter arrival time for Process "
                     << i + 1 << ": ";

                if (!(cin >> processes[i].arrivalTime)) {
                    return 1;
                }

                cout << "Enter burst time for Process "
                     << i + 1 << ": ";

                if (!(cin >> processes[i].burstTime)) {
                    return 1;
                }

                if (processes[i].arrivalTime < 0 ||
                    processes[i].burstTime <= 0) {
                    cout << "Invalid process details!\n";
                    return 1;
                }
            }

            char answer;
            cout << "\nSave this scenario? (y/n): ";
            cin >> answer;

            if (answer == 'y' || answer == 'Y') {
                string name;
                cout << "Enter scenario name: ";
                getline(cin >> ws, name);

                if (saveScenario(name, processes)) {
                    cout << "Scenario saved.\n";
                } else {
                    cout << "Could not save scenario.\n";
                }
            }
        }
        else {
            cout << "Invalid choice!\n";
            continue;
        }

        if (choice == 1) {
            cout << "\nFCFS Scheduling Results\n";
            fcfs(processes, gantt);
        }
        else if (choice == 2) {
            cout << "\nSJF Scheduling Results\n";
            sjf(processes, gantt);
        }
        else {
            cout << "\nMLFQ Scheduling Results\n";
            mlfq(processes, gantt);
        }

        displayResults(processes, gantt);
    }

    return 0;
}
