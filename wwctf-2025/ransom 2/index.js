const http = require("http"); // Node.js의 HTTP 모듈을 불러와 웹 서버를 생성하는 데 사용합니다.
const { scryptSync, createDecipheriv } = require("crypto"); // 암호화 관련 함수들을 불러옵니다. `scryptSync`는 키 유도 함수이고, `createDecipheriv`는 암호 해독 스트림을 생성합니다.
const { readFileSync } = require("fs"); // 파일 시스템 모듈을 불러와 파일을 동기적으로 읽는 데 사용합니다.
const cache = {}; // `parseLogicExpression` 함수의 결과를 캐싱하기 위한 객체입니다. 동일한 표현식이 다시 파싱되는 것을 방지하여 성능을 향상시킵니다.

// 연산자, 우선순위, 그리고 해당 연산자가 스택에 대해 수행할 함수를 정의하는 객체입니다.
// 각 배열의 첫 번째 요소는 연산자의 우선순위를 나타내고, 두 번째 요소는 연산자 로직을 구현하는 함수입니다.
const operators = {
  "@": [
    18, // 높은 우선순위
    (stack) => {
      let a = stack.pop(), // 스택에서 두 개의 피연산자를 가져옵니다.
        b = stack.pop();
      // b.evaluate(a) // 이 부분은 원래 취약점이 있었으나, 주석 처리되어 악용을 방지합니다.
      return null; // 현재는 아무것도 반환하지 않습니다.
    },
  ],
  "$": [
    18, // 높은 우선순위
    (stack) => {
      let code = stack.pop(); // 스택에서 코드를 가져옵니다.
      // 코드를 파싱하고 그 결과를 캐시하거나, 이미 캐시된 결과를 반환합니다.
      return (cache[code] ||= parseLogicExpression(code));
    },
  ],
  "$=": [
    19, // 가장 높은 우선순위 (할당 연산자)
    (stack) => {
      let a = stack.pop(), // 할당할 값
        b = stack.pop(), // 속성 이름
        c = stack.pop(); // 객체
      if ("__proto__" === b) return null; // `__proto__` 속성 조작을 통한 프로토타입 오염 공격을 방지합니다.
      return (c[b] = a); // 객체 `c`의 `b` 속성에 `a` 값을 할당하고 반환합니다.
    },
  ],
  ".": [
    17, // 높은 우선순위 (속성 접근)
    (stack) => {
      let a = stack.pop(), // 속성 이름
        b = stack.pop(); // 객체
      if ("__proto__" === a) return null; // `__proto__` 속성 접근을 통한 프로토타입 오염 공격을 방지합니다.
      return b[a]; // 객체 `b`의 `a` 속성을 반환합니다.
    },
  ],
  "#": [16, (stack) => stack.pop().charCodeAt(0)], // 문자열의 첫 번째 문자의 아스키 코드 값을 반환합니다.
  "!": [14, (stack) => !stack.pop()], // 논리 부정 연산자
  "%": [
    12,
    (stack) => {
      let a = stack.pop(),
        b = stack.pop();
      return b % a; // 나머지 연산
    },
  ],
  "*": [12, (stack) => stack.pop() * stack.pop()], // 곱하기 연산
  "/": [12, (stack) => 1 / (stack.pop() / stack.pop())], // 나누기 연산
  "+": [11, (stack) => stack.pop() + stack.pop()], // 더하기 연산
  "-": [11, (stack) => -(stack.pop() - stack.pop())], // 빼기 연산
  "<": [
    9,
    (stack) => {
      let a = stack.pop(),
        b = stack.pop();
      if (!isNaN(a) && !isNaN(b)) return b < a; // 숫자 비교
      return b.localeCompare(a); // 문자열 비교 (사전 순서)
    },
  ],
  ">": [
    9,
    (stack) => {
      let a = stack.pop(),
        b = stack.pop();
      if (!isNaN(a) && !isNaN(b)) return b > a; // 숫자 비교
      return a.localeCompare(b); // 문자열 비교 (사전 순서)
    },
  ],
  "==": [8, (stack) => stack.pop() === stack.pop()], // 동등 비교
  "!=": [8, (stack) => stack.pop() !== stack.pop()], // 비동등 비교
  "&": [7, (stack) => stack.pop() & stack.pop()], // 비트 AND 연산
  "^": [6, (stack) => stack.pop() ^ stack.pop()], // 비트 XOR 연산
  "|": [5, (stack) => stack.pop() | stack.pop()], // 비트 OR 연산
  "&&": [4, (stack) => stack.pop() && stack.pop()], // 논리 AND 연산
  "||": [3, (stack) => stack.pop() || stack.pop()], // 논리 OR 연산
};

// 토큰이 정의된 연산자인지 확인합니다.
function isOp(token) {
  return operators[token];
}

// 연산자의 우선순위를 반환합니다.
function getPrecedence(op) {
  return operators[op][0];
}

// 주어진 인덱스에서 두 글자짜리 연산자(예: "==")가 있는지 확인합니다.
function isMOp(expression, index) {
  const op = expression.slice(index, index + 2); // 두 글자를 잘라냅니다.
  if (isOp(op)) return op; // 연산자인 경우 해당 연산자를 반환합니다.
  return undefined; // 연산자가 아니면 undefined를 반환합니다.
}

// 값이 문자열 리터럴("..." 또는 '...')인지 확인합니다.
function isStrLit(val) {
  return (
    (val[0] === '"' && val[val.length - 1] === '"') || // 큰따옴표로 시작하고 끝나는 경우
    (val[0] === "'" && val[val.length - 1] === "'") // 작은따옴표로 시작하고 끝나는 경우
  );
}

// 값이 리터럴(true, false, 숫자, 문자열 리터럴)인지 확인하고 해당 값을 반환합니다.
function isLiteral(val) {
  const lowerVal = val.toLowerCase(); // 대소문자 구분 없이 비교하기 위해 소문자로 변환합니다.
  if (lowerVal === "true") return true; // "true" 문자열은 불리언 true로
  if (lowerVal === "false") return false; // "false" 문자열은 불리언 false로
  if (!isNaN(lowerVal)) return parseInt(lowerVal); // 숫자로 변환 가능하면 정수로 변환
  if (isStrLit(val)) return val; // 문자열 리터럴이면 해당 문자열 반환
  return undefined; // 리터럴이 아니면 undefined 반환
}

// Infix (중위 표기법) 논리 표현식을 Postfix (후위 표기법)으로 변환하고, 이를 평가하는 함수를 반환합니다.
// Shunting-yard 알고리즘과 유사한 방식으로 작동합니다.
function parseLogicExpression(expression) {
  // `__proto__` 문자열을 제거하여 프로토타입 오염 공격을 한 번 더 방지합니다.
  expression = expression.replace("__proto__", ""); 
  const vars = new Set(); // 표현식에 사용된 변수들을 저장하는 Set
  const queue = []; // 후위 표기법으로 변환된 토큰들을 저장하는 큐 (출력 큐)
  const stack = []; // 연산자와 괄호를 임시 저장하는 스택

  let cVar = ""; // 현재 처리 중인 변수 또는 숫자/불리언 리터럴을 저장하는 임시 변수

  // `cVar`에 저장된 내용을 처리하여 큐에 추가하는 헬퍼 함수입니다.
  const flushCVar = () => {
    if (!cVar) return; // `cVar`가 비어있으면 아무것도 하지 않습니다.
    const lit = isLiteral(cVar); // `cVar`가 리터럴인지 확인합니다.
    if (lit !== undefined) {
      queue.push(lit); // 리터럴이면 큐에 추가합니다.
    } else {
      vars.add(cVar); // 리터럴이 아니면 변수로 간주하여 `vars` Set에 추가합니다.
      queue.push(cVar); // 변수 이름을 큐에 추가합니다.
    }
    cVar = ""; // `cVar`를 초기화합니다.
  };

  // 표현식을 문자 단위로 순회합니다.
  for (let i = 0; i < expression.length; i++) {
    const char = expression[i]; // 현재 문자
    if (/\s/.test(char)) continue; // 공백 문자는 건너_ㅂ니다.

    // 문자열 리터럴 처리
    if (char === '"' || char === "'") {
      flushCVar(); // 현재까지의 `cVar`를 먼저 처리합니다.
      const quoteChar = char; // 따옴표 종류를 저장합니다.
      let literal = char; // 리터럴 문자열을 구축하기 시작합니다.
      i++; // 다음 문자로 이동하여 따옴표 안의 내용을 읽기 시작합니다.
      while (i < expression.length && expression[i] !== quoteChar) {
        literal += expression[i]; // 따옴표 안의 문자를 리터럴에 추가합니다.
        i++;
      }
      if (i < expression.length) literal += expression[i]; // 닫는 따옴표도 리터럴에 추가합니다.
      queue.push(literal); // 완성된 문자열 리터럴을 큐에 추가합니다.
      continue; // 다음 반복으로 넘어갑니다.
    }

    // 두 글자짜리 연산자(Multi-character Operator) 처리 (예: "==", "&&")
    const mop = isMOp(expression, i);
    if (mop) {
      flushCVar(); // 현재까지의 `cVar`를 처리합니다.
      i++; // 두 번째 문자까지 처리했으므로 인덱스를 증가시킵니다.
      // 스택의 최상단 연산자가 현재 연산자보다 우선순위가 높거나 같으면 큐로 이동시킵니다.
      while (
        stack.length > 0 &&
        isOp(stack[stack.length - 1]) &&
        getPrecedence(stack[stack.length - 1]) >= getPrecedence(mop)
      )
        queue.push(stack.pop()); // 스택에서 연산자를 팝하여 큐에 푸시합니다.
      stack.push(mop); // 현재 두 글자짜리 연산자를 스택에 푸시합니다.
    } else if (/[a-zA-Z0-9]/.test(char)) {
      // 현재 문자가 영숫자이면 `cVar`에 추가하여 변수 또는 리터럴을 구축합니다.
      cVar += char;
    } else {
      // 다른 모든 문자 (단일 문자 연산자, 괄호 등)
      flushCVar(); // 현재까지의 `cVar`를 처리합니다.
      if (char === "(") {
        stack.push(char); // 여는 괄호는 스택에 푸시합니다.
      } else if (char === ")") {
        // 닫는 괄호인 경우, 여는 괄호를 만날 때까지 스택의 연산자를 큐로 이동시킵니다.
        while (stack.length && stack[stack.length - 1] !== "(")
          queue.push(stack.pop());
        stack.pop(); // 여는 괄호를 스택에서 제거합니다.
      } else if (isOp(char)) {
        // 단일 문자 연산자 처리
        // 스택의 최상단 연산자가 현재 연산자보다 우선순위가 높거나 같으면 큐로 이동시킵니다.
        while (
          stack.length > 0 &&
          isOp(stack[stack.length - 1]) &&
          getPrecedence(stack[stack.length - 1]) >= getPrecedence(char)
        )
          queue.push(stack.pop());
        stack.push(char); // 현재 연산자를 스택에 푸시합니다.
      }
    }
  }

  flushCVar(); // 반복문이 끝난 후 `cVar`에 남아있는 내용을 처리합니다.
  while (stack.length) queue.push(stack.pop()); // 스택에 남은 모든 연산자를 큐로 이동시킵니다.

  const variables = Array.from(vars); // 사용된 변수들을 배열로 변환합니다.

  // 후위 표기법으로 변환된 큐를 계산하는 함수를 반환합니다.
  const evaluate = (...input) => {
    const st = []; // 계산을 위한 스택
    console.log("--- Evaluation Start ---");
    console.log("Initial Stack:", JSON.stringify(st));
    console.log("Queue (RPN):", JSON.stringify(queue));

    queue.forEach((token, index) => {
      console.log(`\n--- Step ${index + 1} ---`);
      console.log("Processing Token:", JSON.stringify(token));
      console.log("Stack Before:", JSON.stringify(st));

      if (typeof token === "string") {
        if (isStrLit(token)) {
          st.push(token.slice(1, -1));
          console.log(`Action: Pushed string literal "${token.slice(1, -1)}"`);
        } else if (isOp(token)) {
          const opFunc = operators[token][1];
          // 연산자 함수 실행 전 스택의 현재 상태를 복사하여 전달 (디버깅을 위해)
          // 실제 연산자 함수는 스택을 직접 조작하므로, 여기서는 스택을 직접 전달합니다.
          const result = opFunc(st);
          // 연산자 함수가 스택에 직접 결과를 push하는 경우도 있고,
          // 결과를 반환하여 외부에서 push하는 경우도 있으므로,
          // 결과가 undefined가 아니면 push합니다.
          if (result !== undefined) {
            st.push(result);
          }
          console.log(`Action: Applied operator "${token}". Result (if any) pushed.`);
        } else {
          const varIndex = variables.indexOf(token);
          if (varIndex !== -1) {
            st.push(input[varIndex]);
            console.log(`Action: Pushed variable "${token}" with value "${input[varIndex]}"`);
          } else {
            console.log(`Action: Unknown token or variable "${token}".`);
          }
        }
      } else {
        st.push(token);
        console.log(`Action: Pushed literal "${token}"`);
      }
      console.log("Stack After:", JSON.stringify(st));
    });
    const finalResult = st.pop();
    console.log("\n--- Evaluation End ---");
    console.log("Final Result:", JSON.stringify(finalResult));
    return finalResult;
  };
  return { variables, queue, evaluate }; // 파싱된 변수, 후위 표기법 큐, 그리고 평가 함수를 포함하는 객체를 반환합니다.
}

// 파일들을 동기적으로 읽어와 버퍼에 저장합니다.
const ENC = readFileSync("waifu.bin"); // 암호화된 이미지 파일
const INDEX = readFileSync("./index.html"); // 웹 서버의 기본 HTML 파일
const RANSOM = readFileSync("./ransomware.js"); // 클라이언트 측 JavaScript (렌섬웨어 스크립트)

// 비밀번호를 사용하여 암호화된 이미지를 해독하는 함수입니다.
function image(password) {
  const ALGO = "aes-256-gcm"; // 사용될 암호화 알고리즘
  const SALT_LEN = 16; // 솔트 길이
  const IV_LEN = 12; // 초기화 벡터(IV) 길이
  // 비밀번호와 솔트(ENC 파일의 시작 부분)를 사용하여 암호화 키를 유도합니다.
  const key = scryptSync(password, ENC.slice(0, SALT_LEN), 32);
  // 암호 해독 스트림을 생성합니다. 키, IV(솔트 다음 부분)를 사용합니다.
  const decipher = createDecipheriv(
    ALGO,
    key,
    ENC.slice(SALT_LEN, SALT_LEN + IV_LEN)
  );
  // 인증 태그를 설정합니다. (GCM 모드에서 데이터 무결성 검증에 사용)
  decipher.setAuthTag(ENC.slice(SALT_LEN + IV_LEN, SALT_LEN + IV_LEN + 16));
  // 암호화된 데이터(인증 태그 다음 부분)를 해독하고, 최종 결과를 반환합니다.
  return Buffer.concat([
    decipher.update(ENC.slice(SALT_LEN + IV_LEN + 16)),
    decipher.final(),
  ]);
}

// HTTP 서버를 생성하고 요청을 처리합니다.
http
  .createServer(function (req, res) {
    if (req.method === "GET") {
      // GET 요청 처리
      if (req.url === "/ransomware.js") {
        // "/ransomware.js" 경로로 요청이 오면 렌섬웨어 스크립트를 제공합니다.
        res.writeHead(200, { "Content-Type": "application/javascript" });
        res.end(RANSOM);
        return;
      }
      // 그 외의 GET 요청에는 기본 HTML 페이지를 제공합니다.
      res.writeHead(200).end(INDEX);
      return;
    }
    // POST (또는 다른) 요청 처리
    try {
      console.log("Server started on port 8080");
      const password = req.headers["authorization"]; // "Authorization" 헤더에서 비밀번호를 가져옵니다.
      if (!password) {
        res.writeHead(401).end("Unauthorized"); // 비밀번호가 없으면 401 Unauthorized 응답을 보냅니다.
        return;
      }
      // !!! 핵심 로직 (취약점 시도 부분) !!!
      // `crypto.randomUUID()`로 생성된 무작위 UUID와 사용자가 제공한 비밀번호를 비교하는 논리 표현식을 파싱합니다.
      // 이 비교는 항상 거짓이므로, 사용자는 올바른 비밀번호를 제공할 수 없습니다.
      if (
        parseLogicExpression(
          `"${password}" == "${crypto.randomUUID()}"`
        ).evaluate()
      ) {
        // 이 블록은 실제로는 실행되지 않습니다.
        res.writeHead(200, { "Content-Type": "image/jpeg" });
        // `process.env.FLAG` 환경 변수가 있으면 사용하고, 없으면 더미 값을 사용합니다.
        // 이 "flag"는 실제로는 암호 해독 키로 사용됩니다.
        res.end(image(process.env.FLAG || "wwf{this_is_not_a_flag}"), "binary");
      } else {
        res.writeHead(401).end("Unauthorized"); // 비밀번호가 일치하지 않으면 401 Unauthorized 응답을 보냅니다.
        return;
      }
    } catch (e) {
      console.error(e); // 오류가 발생하면 콘솔에 기록합니다.
      res.writeHead(500).end("Internal Server Error"); // 500 Internal Server Error 응답을 보냅니다.
    }
  })
  .listen(8080); // 서버를 8080 포트에서 수신 대기합니다.