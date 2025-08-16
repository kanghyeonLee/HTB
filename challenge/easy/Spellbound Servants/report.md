1. 해킹 기법: pickle deserialization
2. 해킹 시나리오
   - 미들웨어에서 쿠키값에 있는 auth 값을 가지고 user에다가 base64 디코드를 해주고 pick load를 해줘서 저장해준다. 여기서 역직렬화 취약점 발생
   - pickle.loads함수는 __reduc__()메서드를 가진 객체가 역직렬화되면 자동으로 해당 메서드에 정의된 동작을 실행하게함. 