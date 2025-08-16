1. 해킹 기법: SSTI, LFI
2. 해킹 시나리오:
   - /와 /view 엔드포인트 존재
   - /은 getIndex, /view은 getTpl을 통해 구현
   - Go의 html/template 모듈 취약점
    - 구조체에 정의된 public 메서드는 템플릿 안에서 {{ .MethodName "argument" }}형태로 호출이 가능
    - 따라서 .OutFileContents를 사용해 "/flag.txt"을 인자값으로 줘서 SSTI 공격
