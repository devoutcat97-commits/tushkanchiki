// Общие голоса и план в Firestore (проект tushkanchiki-trip). Без конфига — localStorage этого телефона.
export const FIREBASE = { apiKey: 'AIzaSyAHhkSNFgq9dgdNzi6TLGJs5oQFetkVHsA', projectId: 'tushkanchiki-trip', authDomain: 'tushkanchiki-trip.firebaseapp.com' };

let state = { votes: {}, plan: {} }; // votes: {placeId: {Миха: true}}, plan: {placeId: dayNumber}
let listener = () => {};
let remote = null;

export async function initStore(onChange) {
  listener = onChange;
  if (!FIREBASE || FIREBASE.apiKey.startsWith('ВСТАВЬ')) {
    state = JSON.parse(localStorage.getItem('tush-state') || 'null') || state;
    return listener(state);
  }
  const v = '10.12.2';
  const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-app.js`);
  const fs = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-firestore.js`);
  const ref = fs.doc(fs.getFirestore(initializeApp(FIREBASE)), 'trip', 'main');
  remote = { ref, fs, db: fs.getFirestore() };
  fs.onSnapshot(ref, snap => { state = { votes: {}, plan: {}, ...snap.data() }; listener(state); });
}

async function save(path, value) {
  if (remote) {
    const { fs, ref } = remote;
    return fs.setDoc(ref, nest(path, value === undefined ? fs.deleteField() : value), { merge: true });
  }
  let o = state;
  path.slice(0, -1).forEach(k => (o = o[k] ??= {}));
  value === undefined ? delete o[path.at(-1)] : (o[path.at(-1)] = value);
  localStorage.setItem('tush-state', JSON.stringify(state));
  listener(state);
}
const nest = (path, value) => path.reduceRight((acc, k) => ({ [k]: acc }), value);

export const toggleVote = (placeId, who) => save(['votes', placeId, who], state.votes[placeId]?.[who] ? undefined : true);
export const setDay = (placeId, day) => save(['plan', placeId], day || undefined);
// Места, добавленные бандой вручную: custom: {id: {name, cat, note, ll, link, by}}
export const addPlace = (id, place) => save(['custom', id], place);
export const removePlace = id => save(['custom', id], undefined);
// Любое поле общего документа: касса, «мы здесь», «был здесь», миссии.
export const put = (path, value) => save(path, value);

// Фото лежат отдельными документами trip/ph_*, в main только их список (документ Firestore ≤ 1 МБ).
export async function savePhoto(photoId, img) {
  if (!remote) throw new Error('Фото работают только с общей базой');
  const { fs, db } = remote;
  await fs.setDoc(fs.doc(db, 'trip', photoId), { img });
}
export async function loadPhoto(photoId) {
  if (!remote) return null;
  const { fs, db } = remote;
  return (await fs.getDoc(fs.doc(db, 'trip', photoId))).data()?.img || null;
}
export const deletePhoto = async photoId => { if (remote) await remote.fs.deleteDoc(remote.fs.doc(remote.db, 'trip', photoId)); };
