import redis
import json

# Redis 연결 설정
r = redis.Redis(host='localhost', port=6379, decode_responses=True)

# 대상 계정 및 코인
email = "financial-controller@frontier-board.htb"
coin_symbol = "CLCR"
target_balance = 1000

# Redis 키 패턴 예시: balance:<email>
key = f"balance:{email}"

# 기존 값 불러오기
data = r.get(key)
if not data:
    print(f"[!] No balance entry found for {email} (key: {key})")
    exit()

# JSON 파싱
coins = json.loads(data)

# CLCR 잔고 갱신
updated = False
for coin in coins:
    if coin["symbol"] == coin_symbol:
        coin["availableBalance"] = target_balance
        updated = True

# CLCR이 없으면 추가
if not updated:
    coins.append({
        "symbol": coin_symbol,
        "availableBalance": target_balance
    })

# 저장
r.set(key, json.dumps(coins))
print(f"[+] {email}의 {coin_symbol} 잔고를 {target_balance}으로 설정 완료.")