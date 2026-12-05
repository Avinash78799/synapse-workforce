from dataclasses import replace

from fastapi.testclient import TestClient

from apps.api import main


def test_production_origin_excludes_local_development_origins(monkeypatch):
    frontend = 'https://staging.example.test'
    monkeypatch.setattr(main, 'settings', replace(main.settings, app_env='production', web_origin=frontend))
    client = TestClient(main.app)
    # A malformed body reaches validation for the allowed origin without needing a database.
    accepted = client.post('/api/auth/login', headers={'Origin': frontend}, json={})
    rejected = client.post('/api/auth/login', headers={'Origin': 'http://localhost:3000'}, json={})
    assert accepted.status_code == 422
    assert rejected.status_code == 403
    assert rejected.json()['detail'] == 'Origin is not allowed'
