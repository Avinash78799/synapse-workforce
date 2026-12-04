"""Create a pilot workspace through the existing auth role, with a masked password prompt."""
import argparse
from getpass import GetPassWarning, getpass
import sys
import warnings

from psycopg.errors import UniqueViolation
from pydantic import ValidationError

from apps.api.client_routes import Signup, provision_workspace


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--workspace', required=True, help='Workspace display name')
    parser.add_argument('--owner', required=True, help='Owner display name')
    parser.add_argument('--email', required=True, help='Owner email address')
    parser.add_argument('--category', choices=('ecommerce', 'custom', 'crm'), default='ecommerce')
    args = parser.parse_args()

    if not sys.stdin.isatty():
        parser.error('Run this command in an interactive terminal for the masked password prompt.')
    try:
        with warnings.catch_warnings():
            warnings.simplefilter('error', GetPassWarning)
            password = getpass('Owner password: ')
            confirm = getpass('Confirm password: ')
    except GetPassWarning:
        parser.error('This terminal cannot hide password entry.')
    if password != confirm or password != password.strip():
        parser.error('Passwords must match and cannot start or end with whitespace.')

    try:
        signup = Signup(business_name=args.workspace, owner_name=args.owner, email=args.email,
                        password=password, category=args.category)
    except ValidationError as exc:
        for issue in exc.errors(include_input=False):
            print(f"{issue['loc'][0]}: {issue['msg']}", file=sys.stderr)
        return 2
    try:
        workspace_id = provision_workspace(signup)
    except UniqueViolation:
        print('That account already exists. No workspace was created.', file=sys.stderr)
        return 1
    print(f'Workspace created: {workspace_id}. The owner can sign in and invite team members.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
