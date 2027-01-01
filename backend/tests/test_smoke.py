"""Test fumee minimal : la CI pytest doit trouver au moins un test.

Sans aucun test, pytest sort avec le code 5 et le job echoue.
A remplacer/completer par les vrais tests backend (ST-32).
"""

from fastapi import FastAPI
from fastapi.testclient import TestClient


def test_fastapi_smoke():
    app = FastAPI()

    @app.get("/health")
    def health():
        return {"status": "ok"}

    response = TestClient(app).get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
