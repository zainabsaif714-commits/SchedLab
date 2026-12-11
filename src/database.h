// Saves and loads scheduling scenarios using an SQLite database.
// Include this after the Process class.
#pragma once
#include <sqlite3.h>
#include <string>

const char* DB_FILE = "schedlab.db";

sqlite3* openDatabase() {
    sqlite3* db = nullptr;
    const char* sql =
        "CREATE TABLE IF NOT EXISTS processes ("
        "scenario TEXT, pid INTEGER, arrival INTEGER, burst INTEGER,"
        "PRIMARY KEY (scenario, pid));";

    if (sqlite3_open(DB_FILE, &db) != SQLITE_OK ||
        sqlite3_exec(db, sql, nullptr, nullptr, nullptr) != SQLITE_OK) {
        cout << "Database error: " << sqlite3_errmsg(db) << endl;
        sqlite3_close(db);
        return nullptr;
    }
    return db;
}

// Saving with an existing name replaces the old scenario.
bool saveScenario(const string& name, const vector<Process>& processes) {
    sqlite3* db = openDatabase();
    if (!db) return false;

    sqlite3_stmt* del = nullptr;
    sqlite3_stmt* ins = nullptr;
    bool ok =
        sqlite3_exec(db, "BEGIN;", nullptr, nullptr, nullptr) == SQLITE_OK &&
        sqlite3_prepare_v2(db, "DELETE FROM processes WHERE scenario = ?;",
                           -1, &del, nullptr) == SQLITE_OK &&
        sqlite3_prepare_v2(db, "INSERT INTO processes VALUES (?, ?, ?, ?);",
                           -1, &ins, nullptr) == SQLITE_OK;

    if (ok) {
        sqlite3_bind_text(del, 1, name.c_str(), -1, SQLITE_TRANSIENT);
        ok = sqlite3_step(del) == SQLITE_DONE;
    }

    for (const auto& p : processes) {
        if (!ok) break;
        sqlite3_bind_text(ins, 1, name.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_int(ins, 2, p.pid);
        sqlite3_bind_int(ins, 3, p.arrivalTime);
        sqlite3_bind_int(ins, 4, p.burstTime);
        ok = sqlite3_step(ins) == SQLITE_DONE;
        sqlite3_reset(ins);
    }

    sqlite3_finalize(del);
    sqlite3_finalize(ins);
    ok = sqlite3_exec(db, ok ? "COMMIT;" : "ROLLBACK;",
                      nullptr, nullptr, nullptr) == SQLITE_OK && ok;
    sqlite3_close(db);
    return ok;
}

// Returns an empty list if the scenario is not found.
vector<Process> loadScenario(const string& name) {
    vector<Process> processes;
    sqlite3* db = openDatabase();
    if (!db) return processes;

    sqlite3_stmt* st = nullptr;
    if (sqlite3_prepare_v2(db,
            "SELECT pid, arrival, burst FROM processes "
            "WHERE scenario = ? ORDER BY pid;",
            -1, &st, nullptr) == SQLITE_OK) {
        sqlite3_bind_text(st, 1, name.c_str(), -1, SQLITE_TRANSIENT);
        while (sqlite3_step(st) == SQLITE_ROW) {
            Process p{};
            p.pid = sqlite3_column_int(st, 0);
            p.arrivalTime = sqlite3_column_int(st, 1);
            p.burstTime = sqlite3_column_int(st, 2);
            processes.push_back(p);
        }
    }

    sqlite3_finalize(st);
    sqlite3_close(db);
    return processes;
}
