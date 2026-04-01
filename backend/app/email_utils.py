import smtplib
import random
import os

otp_store = {}

def send_otp(email):
    otp = str(random.randint(100000, 999999))
    otp_store[email] = otp

    try:
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.ehlo()
        server.starttls()
        server.login(os.getenv("EMAIL_USER"), os.getenv("EMAIL_PASS"))
        message = f"Subject: OTP Verification\n\nYour OTP is {otp}"
        server.sendmail(os.getenv("EMAIL_USER"), email, message)

        server.quit()

    except Exception as e:
        print("EMAIL ERROR:", e)

    return otp
def verify_otp(email, otp):
    return otp_store.get(email) == otp