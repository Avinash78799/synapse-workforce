"""Initialize credentials for a clean, simulation-only staging checkout."""
import argparse
import os
from pathlib import Path
import secrets
from urllib.parse import urlsplit

from infrastructure.configure_audit import configure as configure_audit
from infrastructure.configure_webhooks import configure as configure_webhooks


def https_origin(value: str) -> str:
    parsed = urlsplit(value)
    if (parsed.scheme != 'https' or not parsed.hostname or parsed.username is not None
            or parsed.path not in ('', '/') or parsed.query or parsed.fragment
            or any(character.isspace() for character in value)):
        raise ValueError('Enter one HTTPS frontend origin with no path, query, or credentials.')
    parsed.port  # Validate a supplied port as well.
    return f'https://{parsed.netloc}'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--web-origin', required=True, help='Exact Vercel frontend origin')
    args = parser.parse_args()
    try:
        origin = https_origin(args.web_origin)
    except ValueError:
        parser.error('Enter one HTTPS frontend origin with no path, query, or credentials.')
    root = Path(__file__).resolve().parents[1]
    env_path = root / '.env'
    secret_dir = root / '.secrets'
    if env_path.exists() or secret_dir.exists():
        parser.error('Use a clean staging checkout. Existing environment and secrets were left unchanged.')

    secret_dir.mkdir(mode=0o700)
    configure_audit()
    configure_webhooks()
    # Simulation and disabled Zendesk OAuth require no Vault credential.
    placeholder = secret_dir / 'vault_token'
    placeholder.touch(mode=0o644)
    placeholder.chmod(0o644)
    variables = {name: secrets.token_urlsafe(32) for name in (
        'POSTGRES_PASSWORD', 'APP_DB_PASSWORD', 'AUTH_DB_PASSWORD', 'DISPATCH_DB_PASSWORD',
    )}
    variables.update(WEB_ORIGIN=origin, SEED_PASSWORD='')
    with os.fdopen(os.open(env_path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), 'w', encoding='utf-8') as env:
        env.writelines(f'{name}={value}\n' for name, value in variables.items())
    print('Staging settings created. Preserve the signing keys and do not commit .env or .secrets.')


if __name__ == '__main__':
    main()
