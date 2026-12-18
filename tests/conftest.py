import os
import tempfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Use a temporary SQLite database so tests do not need PostgreSQL.
TEST_DB_PATH = Path(tempfile.mkdtemp()) / "test_atm.db"
os.environ["DATABASE_URL"] = f"sqlite+pysqlite:///{TEST_DB_PATH.as_posix()}"
os.environ["SECRET_KEY"] = "test-secret-key-for-tests-only-1234567890"

from database import Base, engine  # noqa: E402
from main import app  # noqa: E402


@pytest.fixture()
def client():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    with TestClient(app) as test_client:
        yield test_client

    Base.metadata.drop_all(bind=engine)
