1. 해킹 기법: Apache Velocity SSTI
2. 전반적인 웹 구조
   - 텍스트를 입력하면 vaxalith로 바꿔주는 사이트
3. 해킹 시나리오
   - pom.xml을 통해 velocity 템플릿 엔진을 사용하는 걸 알 수 있음
   - 입력 텍스트가 velocity 템플릿을 통해 렌더링 되므로 해당 템플릿에 맞게 페이로드 짜면 SSTI 터짐 