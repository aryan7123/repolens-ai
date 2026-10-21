import os
import html
import mailtrap as mt
import logging
from fastapi import HTTPException, status
from starlette.concurrency import run_in_threadpool
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

MAILTRAP_API_KEY = os.getenv("MAILTRAP_API_KEY")
IS_SANDBOX = os.getenv("MAILTRAP_USE_SANDBOX", "true").lower() == "true"
INBOX_ID = os.getenv("MAILTRAP_INBOX_ID")

if not MAILTRAP_API_KEY:
  raise RuntimeError("MAILTRAP_API_KEY is not configured")

client = mt.MailtrapClient(
  token=MAILTRAP_API_KEY,
  sandbox=IS_SANDBOX,
  inbox_id=INBOX_ID
)

def build_email_verification_email(code: str) -> tuple[str, str]:
    safe_code = html.escape(code)

    html_body = f"""
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Email Address</title>
      </head>
      <body style="
        margin: 0;
        padding: 24px;
        background-color: #f4f6f8;
        font-family: Arial, Helvetica, sans-serif;
        color: #1f2937;
      ">
        <div style="
          max-width: 520px;
          margin: 0 auto;
          padding: 32px;
          background-color: #ffffff;
          border-radius: 12px;
        ">
          <h2 style="margin-top: 0; color: #111827;">
            Verify your email address
          </h2>

          <p>Hello,</p>

          <p>
            Thank you for creating a Repo Lens account!
            To complete your registration, please verify your
            email address using the verification code below.
          </p>

          <div style="
            margin: 28px 0;
            padding: 24px;
            background-color: #f3f4f6;
            border-radius: 8px;
            text-align: center;
          ">
            <p style="margin-top: 0; color: #6b7280;">
              YOUR VERIFICATION CODE
            </p>

            <h1 style="
              margin: 12px 0;
              font-size: 32px;
              letter-spacing: 8px;
              color: #111827;
            ">
              {safe_code}
            </h1>

            <p style="margin-bottom: 0; color: #6b7280;">
              This code expires in 10 minutes.
            </p>
          </div>

          <p>
            Enter this code on the email verification page
            to activate your account.
          </p>

          <p>
            If you did not create a Repo Lens account,
            you can safely ignore this email.
          </p>

          <p style="font-size: 13px; color: #6b7280;">
            For your security, do not share this verification
            code with anyone.
          </p>

          <hr style="
            margin: 28px 0;
            border: none;
            border-top: 1px solid #e5e7eb;
          ">

          <p style="font-size: 13px; color: #6b7280;">
            Regards,<br>
            The Repo Lens Team
          </p>
        </div>
      </body>
    </html>
    """

    text_body = (
        "Hello,\n\n"
        "Thank you for creating a Repo Lens account!\n\n"
        "To complete your registration, please verify your "
        "email address using the code below.\n\n"
        f"Your email verification code is: {code}\n\n"
        "This code expires in 10 minutes.\n\n"
        "Enter this code on the email verification page "
        "to activate your account.\n\n"
        "If you did not create a Repo Lens account, "
        "you can safely ignore this email.\n\n"
        "For your security, do not share this verification "
        "code with anyone.\n\n"
        "Regards,\n"
        "The Repo Lens Team"
    )

    return html_body, text_body

async def send_email_verification(
  recipient_email: str,
  code: str,
) -> str:
    html_body, text_body = build_email_verification_email(code)

    mail = mt.Mail(
      sender=mt.Address(
        email="hello@demomailtrap.co",
        name="Repo Lens",
      ),
      to=[mt.Address(email=recipient_email)],
      subject="Verify Your Email Address",
      text=text_body,
      html=html_body,
    )

    try:
      result = await run_in_threadpool(client.send, mail)

      message_ids = result.get("message_ids", [])
      if message_ids:
        return message_ids[0]

      return "accepted"
    except Exception:
      logger.exception("Failed to send verification email")
      raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Unable to send the verification email")
