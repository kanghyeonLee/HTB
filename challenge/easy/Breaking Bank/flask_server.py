from flask import Flask, jsonify
from Crypto.PublicKey import RSA
import base64

def base64url_encode(data: bytes) -> str:
    import base64
    return base64.urlsafe_b64encode(data).rstrip(b'=').decode()

app = Flask(__name__)

with open("public.pem", "rb") as f:
    pub_key = RSA.import_key(f.read())

jwks_data = {
    'keys': [{
        'alg': 'RS256',
        'kty': 'RSA',
        'use': 'sig',
        'n': base64url_encode(pub_key.n.to_bytes((pub_key.n.bit_length() + 7) // 8, 'big')),
        'e': base64url_encode(pub_key.e.to_bytes((pub_key.e.bit_length() + 7) // 8, 'big')),
        'kid': 'ecd807c6-0426-4ff0-9e85-019bebee937c'
    }]
}

@app.route('/.well-known/jwks.json', methods=['GET'])
def serve_jwks():
    return jsonify(jwks_data), 200

if __name__ == '__main__':
    app.run(port=9000)