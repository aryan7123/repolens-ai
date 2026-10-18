import os
import html
import resend
from fastapi import HTTPException, status
from dotenv import load_dotenv

load_dotenv()

resend.api_key = os.getenv("RESEND_API_KEY")

def build_password_reset_email(code: str) -> tuple[str, str]:
    safe_code = html.escape(code)

    html_body = f"""
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your Password Reset Code</title>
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
            Reset your password
          </h2>

          <p>Hello,</p>

          <p>
            We received a request to reset your password.
            Enter the verification code below to continue.
          </p>

          <div style="
            margin: 28px 0;
            padding: 24px;
            background-color: #f3f4f6;
            border-radius: 8px;
            text-align: center;
          ">
            <p style="margin-top: 0; color: #6b7280;">
              YOUR RESET CODE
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
            If you did not request a password reset,
            you can safely ignore this email.
          </p>

          <p style="font-size: 13px; color: #6b7280;">
            For your security, do not share this code with anyone.
          </p>

          <hr style="
            margin: 28px 0;
            border: none;
            border-top: 1px solid #e5e7eb;
          ">

          <p style="font-size: 13px; color: #6b7280;">
            Regards,<br>
            The Support Team
          </p>
        </div>
      </body>
    </html>
    """

    text_body = (
      "Hello,\n\n"
      "We received a request to reset your password.\n\n"
      f"Your password reset code is: {code}\n\n"
      "This code expires in 10 minutes.\n\n"
      "If you did not request a password reset, "
      "you can safely ignore this email.\n\n"
      "For your security, do not share this code with anyone.\n\n"
      "Regards,\n"
      "The Support Team"
    )

    return html_body, text_body


async def send_password_reset_email(
  recipient_email: str,
  code: str,
) -> str:
    html_body, text_body = build_password_reset_email(code)

    params: resend.Emails.SendParams = {
      "from": "Repo Lens <onboarding@resend.dev>",
      "to": [recipient_email],
      "subject": "Your Password Reset Code",
      "html": html_body,
      "text": text_body,
    }

    try:
      result = await resend.Emails.send_async(params)
      return result["id"]
    except Exception:
      raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Mail cannot be sent")
