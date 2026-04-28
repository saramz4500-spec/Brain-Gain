console.log("leaderboard working");

// import Firebase database config
import { db } from "./firebase-config.js";

// import Firestore functions
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js";

// get elements from HTML
const playerNameInput = document.getElementById("playerName");
const leaderboardList = document.getElementById("leaderboardList");
const countdownEl = document.getElementById("winnerCountdown");
const currentRankEl = document.getElementById("currentRank");
const rankNoteEl = document.getElementById("rankNote");

// get today's date in YYYY-MM-DD format
function getTodayKey() {
  return new Date().toLocaleDateString("en-CA");
}

// get start time of today (12:00 AM)
function getTodayStartTime() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

// get start time of tomorrow (used for countdown)
function getTomorrowStartTime() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
}

// store today's date
let today = getTodayKey();

// load leaderboard data from Firestore
async function loadLeaderboard() {
  if (!leaderboardList) return;

  try {
    // get winners for today only
    const q = query(
      collection(db, "challengeWinners"),
      where("date", "==", today)
    );

    const snapshot = await getDocs(q);

    // if no winners yet
    if (snapshot.empty) {
      leaderboardList.innerHTML = "No winners yet.";

      if (currentRankEl) currentRankEl.textContent = "#0";
      if (rankNoteEl) {
        rankNoteEl.textContent = "You completed 0 of 3 challenges today.";
      }

      return;
    }

    const winners = [];

    // push all winners into array
    snapshot.forEach((doc) => {
      winners.push(doc.data());
    });

    // sort winners by finish time (fastest first)
    winners.sort((a, b) => {
      return (a.finishTime || 9999) - (b.finishTime || 9999);
    });

    let html = "";

    // show top 3 winners
    winners.slice(0, 3).forEach((winner, index) => {
      const rank = index + 1;

      // choose medal based on rank
      const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : "🥉";

      let time = winner.finishClock || "--:--";

      // fallback if finishClock is missing
      if (!winner.finishClock && winner.createdAt) {
        time = winner.createdAt.toDate().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit"
        });
      }

      // build HTML for each winner
      html += `
        <div class="winner-row">
          <div class="winner-medal">${medal}</div>

          <div class="winner-info">
            <strong>${winner.name}</strong>
            <span>3 completed challenges</span>
          </div>

          <div class="winner-points">${time}</div>
        </div>
      `;
    });

    leaderboardList.innerHTML = html;

    // check current user's rank
    if (currentRankEl && rankNoteEl) {
      const savedName = localStorage.getItem("playerName");

      const myIndex = winners.findIndex((winner) => {
        return winner.name && winner.name.toLowerCase() === savedName;
      });

      if (myIndex !== -1) {
        currentRankEl.textContent = `#${myIndex + 1}`;
        rankNoteEl.textContent = "You completed 3 of 3 challenges today.";
      } else {
        currentRankEl.textContent = "#0";
        rankNoteEl.textContent = "Complete today’s challenges to join the ranking.";
      }
    }

  } catch (error) {
    console.error("Leaderboard error:", error);

    if (leaderboardList) {
      leaderboardList.innerHTML = "Failed to load winners.";
    }
  }
}

// submit winner to Firestore
async function submitWinner() {
  if (!playerNameInput) return;

  const name = playerNameInput.value.trim();

  // check if name is empty
  if (!name) {
    alert("Please enter your name first");
    return;
  }

  // save name locally
  localStorage.setItem("playerName", name.toLowerCase());

  // check if user already submitted today
  const q = query(
    collection(db, "challengeWinners"),
    where("date", "==", today),
    where("name", "==", name)
  );

  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    loadLeaderboard();
    return;
  }

  // calculate finish time in seconds from start of day
  const startTime = getTodayStartTime();
  const finishTime = Math.floor((Date.now() - startTime) / 1000);

  const now = new Date();

  // get readable time (HH:MM)
  const finishClock = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit"
  });

  // save winner data in Firestore
  await addDoc(collection(db, "challengeWinners"), {
    name: name,
    date: today,
    finishTime: finishTime,
    finishClock: finishClock, 
    createdAt: serverTimestamp()
  });

  alert("Congratulations! You are added to today's winners 🏆");

  loadLeaderboard();
}

// update countdown timer to next day reset
function updateCountdown() {
  const now = Date.now();
  const tomorrowStart = getTomorrowStartTime();

  const remaining = tomorrowStart - now;
  const totalSeconds = Math.max(0, Math.floor(remaining / 1000));

  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");

  if (countdownEl) {
    countdownEl.textContent = `Next reset in: ${hours}:${minutes}:${seconds}`;
  }

  // reload page when day resets
  if (remaining <= 0) {
    location.reload();
  }
}

// listen when all challenges are completed
window.addEventListener("allChallengesCompleted", submitWinner);

// initial load
loadLeaderboard();

// start countdown
updateCountdown();
setInterval(updateCountdown, 1000);

// refresh leaderboard every 5 seconds
setInterval(loadLeaderboard, 5000);