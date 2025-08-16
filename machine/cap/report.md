## 과정

21 ftp vsftpd 3.0.3
22 ssh 
80 Gunicorn

웹페이지
- Nathan 사용자명으로 로그인
- /capture 엔드포인트는 5초동안의 네트워크 패킷을 캡쳐하여 pcap파일로 다운받게 해주는 것
  
IDOR
- Insecure Direct Object References
- 데이터베이스 같은 거에서 사용자로부터 입력받은 객체 식별자를 어떤 검증없이 그대로 처리하여 조회하게끔 해주는 것

-> /data/1 과 /download/1이 그렇죠?
-> 따라서 download/x의 모든 것을 다운받아 조회해봐서 내부 서버 통신중에 credential 정보있는지 파악
1. 유저명 nathan
2. Buck3tH4TF0RM3!


CVE-2021-3560

/usr/bin/python3.8 = cap_setuid,cap_net_bind_service+eip