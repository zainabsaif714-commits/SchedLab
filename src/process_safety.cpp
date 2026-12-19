#include <iostream>
#include <sys/types.h>
#include <sys/wait.h>
#include <sys/resource.h>
#include <unistd.h>
#include <cerrno>
#include <cstdlib>
#include <vector>

using namespace std;

int main(int argc, char* argv[]) {

    int childCount = 5;

    if (argc > 1) {
        childCount = atoi(argv[1]);
    }

    if (childCount <= 0 || childCount > 100) {
        cerr << "Invalid child count\n";
        return 1;
    }

    vector<pid_t> children;

    for (int i = 0; i < childCount; i++) {

        pid_t pid = fork();

        if (pid < 0) {
            perror("fork failed");

            for (pid_t child : children) {
                int status;
                while (waitpid(child, &status, 0) < 0 &&
                       errno == EINTR) {}
            }

            return 1;
        }

        if (pid == 0) {

            volatile unsigned long result = 0;

            for (unsigned long j = 0; j < 1000000; j++) {
                result += j;
            }

            return result == 0 ? 1 : 0;
        }

        children.push_back(pid);
    }

    for (pid_t child : children) {

        int status;
        pid_t result;

        do {
            result = waitpid(child, &status, 0);
        } while (result < 0 && errno == EINTR);

        if (result < 0) {
            perror("waitpid failed");
            return 1;
        }

        if (!WIFEXITED(status) || WEXITSTATUS(status) != 0) {
            cerr << "Child process failed\n";
            return 1;
        }
    }

    struct rusage usage {};

    if (getrusage(RUSAGE_CHILDREN, &usage) == -1) {
        perror("getrusage failed");
        return 1;
    }

    int status;
    errno = 0;

    pid_t remaining = waitpid(-1, &status, WNOHANG);

    if (remaining != -1 || errno != ECHILD) {
        cerr << "Zombie or unreaped child detected\n";
        return 1;
    }

    cout << "Process safety test PASSED\n";
    cout << "Children created and reaped: " << childCount << "\n";

    cout << "User CPU time: "
         << usage.ru_utime.tv_sec << " seconds\n";

    cout << "System CPU time: "
         << usage.ru_stime.tv_sec << " seconds\n";

    cout << "Maximum resident memory: "
         << usage.ru_maxrss << " KB\n";

    cout << "No unreaped child processes detected.\n";

    return 0;
}
