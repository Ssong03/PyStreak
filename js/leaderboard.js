// 리더보드 데이터 레이어: 전체 사용자 중 XP 상위 랭킹 조회.
import { db } from "./firebaseConfig.js";
import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  where,
  getCountFromServer,
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

export async function fetchTopUsers(n = 50) {
  const q = query(collection(db, "users"), orderBy("xp", "desc"), limit(n));
  const snap = await getDocs(q);
  return snap.docs.map((d, i) => ({
    id: d.id,
    rank: i + 1,
    name: d.data().name,
    xp: d.data().xp || 0,
  }));
}

// 상위 목록 밖에 있을 때, XP를 몰라도(=전체를 안 받아도) 등수만 셀 수 있도록
// count 집계 쿼리를 사용한다.
export async function fetchMyRank(myXp) {
  const q = query(collection(db, "users"), where("xp", ">", myXp));
  const snap = await getCountFromServer(q);
  return snap.data().count + 1;
}
