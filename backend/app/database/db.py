import os
import sqlite3
from contextlib import closing
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[3]

DEFAULT_DATABASE_PATH = PROJECT_ROOT / "backend" / "data" / "loanwise.db"


def get_database_path() -> Path:
    configured_path = os.getenv("DATABASE_PATH", "").strip()
    if configured_path:
        db_path = Path(configured_path)
    else:
        db_path = DEFAULT_DATABASE_PATH
    db_path.parent.mkdir(parents=True, exist_ok=True)
    return db_path


def get_connection() -> sqlite3.Connection:
    connection = sqlite3.connect(
        get_database_path(),
        timeout=10,
    )
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database() -> None:
    with closing(get_connection()) as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS applications (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                prediction TEXT NOT NULL,

                approval_probability REAL NOT NULL,

                threshold REAL NOT NULL,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

            )
        """)
        connection.commit()


def save_application(
    prediction: str,
    probability: float,
    threshold: float,
) -> int:
    with closing(get_connection()) as connection:
        cursor = connection.execute(
            """
            INSERT INTO applications (
                prediction,
                approval_probability,
                threshold
            )
            VALUES (?, ?, ?)
            """,
            (prediction, probability, threshold),
        )
        connection.commit()
        return int(cursor.lastrowid)


def get_application_history() -> list[dict]:
    with closing(get_connection()) as connection:
        records = connection.execute(
            """
            SELECT id, prediction, approval_probability, threshold, created_at
            FROM applications
            ORDER BY id DESC
            """
        ).fetchall()
        return [dict(record) for record in records]
