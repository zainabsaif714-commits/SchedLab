#include <iostream>
#include <vector>
#include <algorithm>
#include <deque>
#include <iomanip>
#include <string>
#include <set>
using namespace std;

class Process {
public:
    int pid, arrivalTime, burstTime;
    int completionTime = 0;
    int turnaroundTime = 0;
    int waitingTime = 0;
    int responseTime = 0;
};

struct Slot {
    int pid;
    int start;
    int end;
};

void fcfs(vector<Process>& p, vector<Slot>& gantt) {
    stable_sort(p.begin(), p.end(), [](const Process& a, const Process& b) {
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
    int time = 0, completed = 0;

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

    stable_sort(p.begin(), p.end(), [](const Process& a, const Process& b) {
        return a.arrivalTime < b.arrivalTime;
    });

    deque<int> q[3];
    vector<int> remaining(n);
    vector<int> used(n, 0);

    int quantum[3] = {2, 4, 0};

    for (int i = 0; i < n; i++)
        remaining[i] = p[i].burstTime;

    int time = 0, completed = 0, next = 0;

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

        if (level < 2)
            run = min(run, quantum[level] - used[i]);

        if (level > 0 && next < n)
            run = min(run, p[next].arrivalTime - time);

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

void runRR(vector<Process>& p, vector<Slot>& gantt, int quantum) {
    int n = p.size(), time = 0, done = 0, next = 0;
    vector<int> order(n), left(n);
    for (int i = 0; i < n; i++) { order[i] = i; left[i] = p[i].burstTime; }
    stable_sort(order.begin(), order.end(), [&](int x, int y) { return p[x].arrivalTime < p[y].arrivalTime; });
    deque<int> ready;
    auto arrive = [&]() {
        while (next < n && p[order[next]].arrivalTime <= time) ready.push_back(order[next++]);
    };
    while (done < n) {
        arrive();
        if (ready.empty()) {
            int start = p[order[next]].arrivalTime;
            gantt.push_back({0, time, start});
            time = start;
            continue;
        }
        int i = ready.front();
        ready.pop_front();
        int run = min(quantum, left[i]);
        if (!gantt.empty() && gantt.back().pid == p[i].pid) gantt.back().end += run;
        else gantt.push_back({p[i].pid, time, time + run});
        time += run;
        left[i] -= run;
        arrive();
        if (left[i] > 0) ready.push_back(i);
        else { p[i].completionTime = time; done++; }
    }
}

void runPriority(vector<Process>& p, vector<Slot>& gantt, const vector<int>& pr) {
    int n = p.size(), time = 0;
    vector<bool> finished(n, false);
    for (int done = 0; done < n;) {
        int best = -1, next = -1;
        for (int i = 0; i < n; i++) {
            if (finished[i]) continue;
            if (p[i].arrivalTime > time) {
                if (next == -1 || p[i].arrivalTime < next) next = p[i].arrivalTime;
            } else if (best == -1 || pr[i] < pr[best] ||
                       (pr[i] == pr[best] && p[i].arrivalTime < p[best].arrivalTime)) {
                best = i;
            }
        }
        if (best == -1) {
            gantt.push_back({0, time, next});
            time = next;
            continue;
        }
        gantt.push_back({p[best].pid, time, time + p[best].burstTime});
        time += p[best].burstTime;
        p[best].completionTime = time;
        finished[best] = true;
        done++;
    }
}

int main() {
    string algorithm;
    int n;

    if (!(cin >> algorithm >> n)) {
        cout << "{\"error\":\"Invalid input\"}";
        return 1;
    }

    transform(algorithm.begin(), algorithm.end(),
              algorithm.begin(), ::toupper);

    if (n <= 0 || n > 100) {
        cout << "{\"error\":\"Invalid process count\"}";
        return 1;
    }

    vector<Process> processes(n);
    vector<Slot> gantt;
    set<int> ids;

    for (int i = 0; i < n; i++) {
        cin >> processes[i].pid
            >> processes[i].arrivalTime
            >> processes[i].burstTime;

        if (processes[i].pid <= 0 ||
            processes[i].arrivalTime < 0 ||
            processes[i].burstTime <= 0 ||
            !ids.insert(processes[i].pid).second) {
            cout << "{\"error\":\"Invalid or duplicate process details\"}";
            return 1;
        }
    }

    if (algorithm == "FCFS")
        fcfs(processes, gantt);
    else if (algorithm == "SJF")
        sjf(processes, gantt);
    else if (algorithm == "RR") {
        int quantum = 2;
        if (!(cin >> quantum) || quantum <= 0) quantum = 2;
        runRR(processes, gantt, quantum);
    }
    else if (algorithm == "PRIORITY") {
        vector<int> pr(processes.size(), 0);
        for (auto& value : pr) if (!(cin >> value)) value = 0;
        runPriority(processes, gantt, pr);
    }
    else if (algorithm == "MLFQ")
        mlfq(processes, gantt);
    else {
        cout << "{\"error\":\"Unsupported algorithm\"}";
        return 1;
    }

    double totalWT = 0, totalTAT = 0, totalRT = 0;

    for (auto& p : processes) {
        p.turnaroundTime = p.completionTime - p.arrivalTime;
        p.waitingTime = p.turnaroundTime - p.burstTime;

        for (const auto& s : gantt) {
            if (s.pid == p.pid) {
                p.responseTime = s.start - p.arrivalTime;
                break;
            }
        }

        totalWT += p.waitingTime;
        totalTAT += p.turnaroundTime;
        totalRT += p.responseTime;
    }

    sort(processes.begin(), processes.end(),
         [](const Process& a, const Process& b) {
             return a.pid < b.pid;
         });

    cout << fixed << setprecision(2);

    cout << "{\"algorithm\":\"" << algorithm << "\",\"processes\":[";

    for (int i = 0; i < n; i++) {
        auto& p = processes[i];

        if (i > 0) cout << ",";

        cout << "{\"pid\":" << p.pid
             << ",\"arrival_time\":" << p.arrivalTime
             << ",\"burst_time\":" << p.burstTime
             << ",\"completion_time\":" << p.completionTime
             << ",\"turnaround_time\":" << p.turnaroundTime
             << ",\"waiting_time\":" << p.waitingTime
             << ",\"response_time\":" << p.responseTime
             << "}";
    }

    cout << "],\"gantt_chart\":[";

    for (size_t i = 0; i < gantt.size(); i++) {
        if (i > 0) cout << ",";

        cout << "{\"pid\":" << gantt[i].pid
             << ",\"start\":" << gantt[i].start
             << ",\"end\":" << gantt[i].end
             << "}";
    }

    cout << "],\"averages\":{"
         << "\"waiting_time\":" << totalWT / n
         << ",\"turnaround_time\":" << totalTAT / n
         << ",\"response_time\":" << totalRT / n
         << "}}";

    return 0;
}
