from .database import get_connection
from .scenario_repository import save_scenario, get_scenario_by_id

try:
    conn = get_connection()
    with conn.cursor() as cur:
        cur.execute("SELECT NOW()")
        print("✅ Connected to PostgreSQL at", cur.fetchone()[0])
    conn.close()

    saved = save_scenario(
        user_id=1,
        name="Connectivity Test",
        algorithm="SJF",
        processes=[
            {"pid": 1, "arrival_time": 0, "burst_time": 4},
            {"pid": 2, "arrival_time": 1, "burst_time": 2},
        ],
    )
    print("✅ Saved scenario id:", saved["id"])
    print("✅ Retrieved:", get_scenario_by_id(saved["id"]))
except Exception as e:
    print("❌ Database test failed:", e)
