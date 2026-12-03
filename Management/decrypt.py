import base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

KEY = base64.b64decode("C+XDTUB0EuPY7BE+xzRcMP6dNjWd0h0GPxdt8tWSTVY=")
raw = base64.b64decode(open("app.enc").read().strip())

iv, ct = raw[:12], raw[12:]
plain = AESGCM(KEY).decrypt(iv, ct, None)   # no AAD in the loader

open("app.dec.js", "wb").write(plain)
print(plain[:500].decode(errors="replace"))
