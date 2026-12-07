import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue } from "firebase/database";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDPzrtdLnVMsSxI7yVPDactAZ8iURiRo8A",
  authDomain: "word---chain.firebaseapp.com",
  databaseURL: "https://word---chain-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "word---chain",
  storageBucket: "word---chain.firebasestorage.app",
  messagingSenderId: "113499626744",
  appId: "1:113499626744:web:37f46c9a633a1d51be6f0d"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

/** uid của phiên hiện tại (ẩn danh hoặc Google). Security Rules dùng uid này
 *  trong rooms/{id}/members để chỉ người trong phòng mới được ghi. */
export function requireUid() {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Đang kết nối máy chủ, thử lại sau giây lát!");
  return uid;
}

/* Giờ theo đồng hồ SERVER. Timer của game phải dùng cái này: Date.now() của mỗi
 * máy có thể lệch vài chục giây → người này hết giờ sớm, người kia không bao giờ hết. */
let serverOffset = 0;
onValue(ref(db, ".info/serverTimeOffset"), snap => { serverOffset = snap.val() || 0; });
export function serverNow() {
  return Date.now() + serverOffset;
}
