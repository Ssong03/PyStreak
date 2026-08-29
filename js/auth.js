// 계정 데이터 레이어: 이름+생년월일 로그인/회원가입, 기기별 로그인 세션 저장.
// 화면(뷰) 렌더링은 app.js에서 담당.
import { db } from "./firebaseConfig.js";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  addDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const SESSION_KEY = "pystreak_uid";

export function getSavedUid() {
  return localStorage.getItem(SESSION_KEY);
}

export function saveUid(uid) {
  localStorage.setItem(SESSION_KEY, uid);
}

export function clearUid() {
  localStorage.removeItem(SESSION_KEY);
}

export async function userExists(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists();
}

// 이름으로 계정을 찾는다. 동명이인이면 여러 개 반환.
export async function findUsersByName(name) {
  const q = query(collection(db, "users"), where("name", "==", name));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, name: d.data().name, birthdate: d.data().birthdate }));
}

// 새 계정 생성. 진행상황(XP 등) 필드는 넣지 않음 - state.js의 initState가
// defaultState()와 merge해서 채운다.
export async function createUser(name, birthdate) {
  const ref = await addDoc(collection(db, "users"), {
    name,
    birthdate,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export function formatBirthdate(birthdate) {
  return String(birthdate).replaceAll("-", ".");
}
