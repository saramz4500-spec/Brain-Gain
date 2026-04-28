// import Firebase database config
import { db } from "./firebase-config.js";

// import Firestore functions
import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js";

// function to load or create today's challenges
async function loadDailyChallenges() {

  // get today's date as a key (YYYY-MM-DD)
  const today = new Date().toLocaleDateString("en-CA");

  // reference to today's document in Firestore
  const dailyRef = doc(db, "dailyChallenges", today);

  // try to get today's challenges
  const dailySnap = await getDoc(dailyRef);

  // if challenges already exist, return them
  if (dailySnap.exists()) {
    return dailySnap.data().challengeIds;
  }

  // if not exist → create new daily challenges
  const snapshot = await getDocs(collection(db, "challenges"));

  const allChallenges = [];

  // collect only active challenges
  snapshot.forEach(doc => {
    const data = doc.data();
    if (data.isActive) {
      allChallenges.push({ id: doc.id, ...data });
    }
  });

  // shuffle challenges randomly
  const shuffled = allChallenges.sort(() => 0.5 - Math.random());

  // pick 3 random challenges
  const selected = shuffled.slice(0, 3);

  // save today's challenges in Firestore
  await setDoc(dailyRef, {
    date: today,
    challengeIds: selected.map(c => c.id),
    createdAt: new Date()
  });

  // return selected challenge IDs
  return selected.map(c => c.id);
}