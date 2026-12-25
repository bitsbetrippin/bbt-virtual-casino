"""Exercise competing SQLite writers against the same grant."""
import sqlite3
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier

with TemporaryDirectory() as directory:
    path = Path(directory) / "race.db"
    db = sqlite3.connect(path)
    db.execute("PRAGMA foreign_keys=ON")
    for file in sorted(Path("migrations").glob("*.sql")):
        db.executescript(file.read_text())
    db.execute("INSERT INTO players VALUES ('p','race@example.invalid',0)")
    db.commit()
    gate = Barrier(2)

    def activate(_):
        conn = sqlite3.connect(path, timeout=10)
        try:
            conn.execute("PRAGMA foreign_keys=ON")
            gate.wait(timeout=10)
            with conn:
                return conn.execute("""UPDATE players SET verified=1
                    WHERE id='p' AND email='race@example.invalid' AND verified=0
                    RETURNING id""").fetchall()
        finally:
            conn.close()

    with ThreadPoolExecutor(2) as pool:
        assert sorted(pool.map(activate, range(2))) == [[], [('p',)]]
    assert db.execute("SELECT count(*) FROM player_profiles").fetchone() == (1,)
    assert db.execute("SELECT amount FROM grants").fetchall() == [(500000,)]
    print("Two verification attempts, one activation and one starting grant.")

    def reserve(key):
        conn = sqlite3.connect(path, timeout=10)
        try:
            conn.execute("PRAGMA foreign_keys=ON")
            gate.wait(timeout=10)
            with conn:
                conn.execute("""INSERT INTO reservations
                  (round_id,player_id,request_id,game,ruleset,stake)
                  VALUES (?,'p',?,'test','1',400000)""", (key, key))
            return "accepted"
        except sqlite3.IntegrityError as exc:
            return str(exc)
        finally:
            conn.close()

    with ThreadPoolExecutor(2) as pool:
        assert sorted(pool.map(reserve, ["a", "b"])) == ["accepted", "insufficient funds"]
    db.close()
    with sqlite3.connect(path) as reopened:
        assert reopened.execute("SELECT available,reserved FROM balances").fetchall() == [(100000, 400000)]
    reopened.close()
    print("Two competing writers, one accepted. Balance verified after reopening.")
