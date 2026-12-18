
import os
import smtplib
from email.message import EmailMessage

def send_mail(to, subject, body):
    try:
        sender_email = os.getenv("GMAIL_EMAIL")
        app_password = os.getenv("GMAIL_APP_PASSWORD")

        if not sender_email or not app_password:
            raise ValueError("Gmail credentials are missing")

        msg = EmailMessage()
        msg["From"] = sender_email
        msg["To"] = to
        msg["Subject"] = subject
        msg.set_content(body)

        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(sender_email, app_password)
            server.send_message(msg)

        print("Email sent successfully")
        return True

    except Exception as e:
        print("Could not send email:", str(e))
        return False
