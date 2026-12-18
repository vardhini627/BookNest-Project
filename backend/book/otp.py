import random
import string

def genotp():
    otp = ''
    for i in range(2):
        otp = otp + random.choice(string.ascii_uppercase)
        otp = otp + random.choice(string.digits)
        otp = otp + random.choice(string.ascii_lowercase)

    return otp

print(genotp())
