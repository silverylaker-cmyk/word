# 보카팝 (VocaPop)

이미지로 영어 단어를 암기하는 한 장짜리 웹앱입니다. 단어장, 플래시카드, 스피드 퀴즈, 짝맞추기를 모두 `index.html` 안에서 실행합니다.

단어와 진도, 경험치는 이 브라우저 안에만 저장됩니다. 서버로 보내지 않습니다.

## 여는 방법

`index.html`을 더블클릭하면 브라우저에서 바로 열립니다.

GitHub Pages를 켜 두면 아래 주소로도 열 수 있습니다.

https://silverylaker-cmyk.github.io/word/

## GitHub Pages 설정

이 저장소는 지금 Pages가 꺼져 있습니다. 사이트 주소는 Pages를 켜야 생깁니다.

1. 저장소 **Settings** → **Pages**
2. **Build and deployment**의 Source를 **Deploy from a branch**로 선택
3. Branch는 **main**, Folder는 **/ (root)** 로 두고 Save

`index.html`이 저장소 최상위에 있으므로 폴더는 root입니다. 저장 후 1–2분이 지나면 위 주소에서 열립니다.

## 이미지에서 단어 읽기

사진 인식은 브라우저의 Tesseract.js가 하고, 영어/한국어 데이터는 인터넷(jsDelivr)에서 받습니다. API 키나 유료 가입은 필요 없습니다.

인터넷이 없거나 인식에 실패하면 자동 읽기만 건너뜁니다. 그 상태에서도 단어를 직접 추가하거나 텍스트로 붙여넣을 수 있습니다.
