# 개발 참여

## 개발 환경

준비물은 [README](README.md#빠른-시작)를, 코드 구조는 [구조](docs/ARCHITECTURE.md)를 참고하세요.

```bash
npm ci
npm run build
docker compose up -d --build --wait
npm run dev
```

`npm run dev`는 파일이 바뀔 때마다 `dist/`를 다시 빌드합니다. 브라우저를 새로고침해 확인하고, `plugin.json`을 바꿨다면 `docker compose restart grafana`를 실행하세요. 배포용으로 `npm run build`를 하기 전에는 `Ctrl + C`로 종료합니다.

## 명령

| 명령 | 용도 |
|---|---|
| `npm run typecheck` | 타입 검사 |
| `npm run lint` | 린트 |
| `npm run test:ci` | 단위 테스트 |
| `npm run build` | 배포용 빌드 |
| `npm run e2e` | e2e 테스트 |

e2e는 데모 환경을 실행한 상태에서 사용합니다. 처음 한 번은 브라우저를 설치합니다.

```bash
npx playwright install --with-deps chromium
GRAFANA_URL=http://localhost:3000 npm run e2e
```

## 작업 순서

1. `main`에서 브랜치를 만듭니다. 예: `feat/...`, `fix/...`, `docs/...`
2. 수정하고 `typecheck`, `lint`, `test:ci`, `build`를 실행합니다.
3. 데모 대시보드에서 위성 화면을 확인합니다. 비행기 모드는 패널 옵션의 `Satellite mode`를 꺼서 확인합니다.
4. 옵션이나 데이터 형식이 바뀌면 `docs/`도 함께 수정합니다.
5. Pull Request를 만듭니다.

커밋 메시지는 `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`로 시작합니다.

## 지켜야 할 것

- `.config/`는 Grafana 도구가 관리하므로 수정하지 않습니다.
- `plugin.json`의 ID와 type은 임의로 바꾸지 않습니다.
- `.env`, 토큰, 원본 텔레메트리(`data/*.lp`)를 커밋하지 않습니다.
- `src/data`에는 Cesium 의존성을 넣지 않고, 계산 로직에는 단위 테스트를 추가합니다.

## 문의

버그 제보, 기능 제안, 질문은 이 저장소의 **Issues**에 남겨 주세요. 재현 방법, Grafana 버전, 브라우저 콘솔의 오류 메시지를 함께 적어 주시면 확인이 빠릅니다.
