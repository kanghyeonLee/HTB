# 과정

- nmap
  - 20,80,3000 (Node.js Express)

- site
  - 3000번 포트 
  - express query language for api
  - 엔드포인트 /graphql

- GraphQL 인트로스펙션 기능 활용
  - enumeration: https://graphql.org/learn/introspection/
  1. __schema의 queryType named을 조사
  2. __type(name:"") 특정 type의 name,kind를 조사
  3. field 조사

- 여기서는 curl을 이용해 grapql enum을 진행
- enum을 통해 계정정보 탈취
- 이때 특정 타입의 필드의 필드값을 찾고싶을때 필드를 써야함. (User가 아닌 user)
- helpme@helpme.com
- godhelpmeplz


- site
  - 80번 포트
  - feroxbuster를 통해 /support 엔드포인트 확인
  - helpdeskz 오프소스 플랫폼
  - readme.html파일에서 버전확인
  - expoit탐색
  - 아까 얻은 계정으로 로그인 가능

exploit
- https://www.exploit-db.com/exploits/41200
- https://www.exploit-db.com/exploits/40300