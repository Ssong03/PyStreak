// Firebase 콘솔(console.firebase.google.com) > 프로젝트 설정 > 내 앱(웹) 에서
// 발급받은 config 값을 아래에 그대로 붙여넣으세요. (README.md 참고)
// 이 값들은 비밀키가 아니라 공개되어도 되는 식별자입니다 - 실제 접근 제어는
// Firestore 보안 규칙이 담당합니다.
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentSingleTabManager,
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBWRPjczbYxmhcTqt7vNwPPhvCjDNKGljs",
  authDomain: "pystreak.firebaseapp.com",
  projectId: "pystreak",
  storageBucket: "pystreak.firebasestorage.app",
  messagingSenderId: "974313388263",
  appId: "1:974313388263:web:d6dc3f039ce1543150ca42",
};

const app = initializeApp(firebaseConfig);

// 오프라인일 때도 마지막으로 읽은 데이터를 쓸 수 있게 하는 로컬 캐시(IndexedDB).
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentSingleTabManager({}) }),
});
