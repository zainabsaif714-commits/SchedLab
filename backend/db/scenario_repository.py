from psycopg2.extras import RealDictCursor
from .database import get_connection


def save_scenario(user_id, name, algorithm, processes, time_quantum=None):
    """Save a scenario and its processes in one transaction."""
    conn = get_connection()
    try:
        with conn:  # commits on success, rolls back on error
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute(
                    """INSERT INTO scenarios (user_id, name, algorithm, time_quantum)
                       VALUES (%s, %s, %s, %s) RETURNING *""",
                    (user_id, name, algorithm, time_quantum),
                )
                scenario = cur.fetchone()

                for p in processes:
                    cur.execute(
                        """INSERT INTO processes
                           (scenario_id, pid, arrival_time, burst_time)
                           VALUES (%s, %s, %s, %s)""",
                        (scenario["id"], p["pid"], p["arrival_time"], p["burst_time"]),
                    )
        return scenario
    finally:
        conn.close()


def get_scenarios_by_user(user_id):
    conn = get_connection()
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(
                "SELECT * FROM scenarios WHERE user_id = %s ORDER BY created_at DESC",
                (user_id,),
            )
            return cur.fetchall()
    finally:
        conn.close()


def get_scenario_by_id(scenario_id):
    conn = get_connection()
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute("SELECT * FROM scenarios WHERE id = %s", (scenario_id,))
            scenario = cur.fetchone()
            if scenario is None:
                return None
            cur.execute(
                """SELECT pid, arrival_time, burst_time
                   FROM processes WHERE scenario_id = %s ORDER BY id""",
                (scenario_id,),
            )
            scenario["processes"] = cur.fetchall()
            return scenario
    finally:
        conn.close()
