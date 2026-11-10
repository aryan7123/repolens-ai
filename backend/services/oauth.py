import os
from authlib.integrations.starlette_client import OAuth

oauth = OAuth()

# Google Login
oauth.register(
    name="google",
    client_id=os.getenv("GOOGLE_CLIENT_ID"),
    client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={ "scope": "openid email profile" }
)

# GitHub Login
oauth.register(
    name="github",
    client_id=os.getenv("GITHUB_CLIENT_ID"),
    client_secret=os.getenv("GITHUB_CLIENT_SECRET"),
    authorize_url="https://github.com/login/oauth/authorize",
    access_token_url="https://github.com/login/oauth/access_token",
    api_base_url=os.getenv("GITHUB_API"),
    client_kwargs={"scope": "user:email"},
)

async def get_profile(provider: str, client, token) -> tuple[str, str]:
    """Returns (email, name). Raises ValueError if the provider has no verified email."""
    if provider == "google":
        info = token["userinfo"]
        if not info.get("email_verified"):
            raise ValueError("Email not verified")
        return info["email"].lower(), info.get("name") or info["email"]

    # GitHub: the profile may hide the email, so ask for the email list
    profile = (await client.get("user", token=token)).json()
    emails = (await client.get("user/emails", token=token)).json()
    primary = next((e for e in emails if e["primary"] and e["verified"]), None)

    if not primary:
        raise ValueError("No verified email")
    return primary["email"].lower(), profile.get("name") or profile["login"]
