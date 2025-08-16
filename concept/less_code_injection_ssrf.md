## Overview

LESS는 CSS를 좀 더 효율적으로 작성하게 해주는 도구인데 @import 지시문을 이용해 다른 파일의 내용을 불러와 사용할 수 있다.

일반적으로 @import (inline) 옵션은 외부 css 파일을 가져와 최종 css 파일에 직접 삽입하게 된다. 이를 통해 악의적인 코드를 주입할 수 있다. 예를 들어 file:// protocol을 통해 local file을 불러일으킬 수 있거나, SSRF를 이용할 수 있다.

## Exploitation

1. SugarCRM에서 ?lm=처럼 스타일 시트에 LESS 엔진이 직접적으로 처리하는 파라미터가 있는지 확인
2. 원래 구문을 close하고 새로운 지시문을 inject.
   - ;이나 }을 사용해서 이전 구문 close
3. @import (inline) '<URL>';을 통해 자원을 읽음
4. 선택적으로 data: URI같은 marker를 주입하여 탈취한 데이터를 명확히 식별하게 함

## Detection

- .less나 .css을 포함하는 엔드포인트가 있고 쿼리 파라미터가 취약한지 찾기
- 소스코드상 사용자 입력이 LESS 렌더링 함수에 직접 전달되는지 확인. 특히 @media all {.preview {...${userInput}...}}같은 것은 LESS 렌더링함수가 처리할 가능성이 있음.
