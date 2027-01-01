from types import SimpleNamespace


def get_current_user():
    """DUMMY: Person A replaces this with real login before deploying user data."""
    return SimpleNamespace(id="dev-user", email="dev@example.com")
