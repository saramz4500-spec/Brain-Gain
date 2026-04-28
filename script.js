// Get menu button and navigation menu elements
const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");
const navLinks = document.querySelectorAll(".nav a");
const currentPage = document.body.dataset.page;

// Toggle mobile navigation menu
if (menuBtn && navMenu) {
  menuBtn.addEventListener("click", () => {
    navMenu.classList.toggle("show");
    const expanded = navMenu.classList.contains("show");
    menuBtn.setAttribute("aria-expanded", expanded ? "true" : "false");
  });
}

// Highlight the active page link and close menu when a link is clicked
navLinks.forEach((link) => {
  if (link.dataset.nav === currentPage) {
    link.classList.add("active");
  }

  link.addEventListener("click", () => {
    if (navMenu) navMenu.classList.remove("show");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  });
});

// Get challenge page elements
const nameInput = document.getElementById("playerName");
const nameError = document.getElementById("nameError");
const challengeList = document.getElementById("challengeList");
const completedCountEl = document.getElementById("completedCount");
const progressFill = document.getElementById("progressFill");
const progressPercentEl = document.getElementById("progressPercent");
const messageBox = document.getElementById("messageBox");
const completedNote = document.getElementById("completedNote");
const todayDateText = document.getElementById("todayDateText");

// Run challenge logic only if challenge elements exist
if (challengeList && completedCountEl && progressFill && messageBox) {

  // Get today's date as a local date key
  function getLocalDateKey() {
    const now = new Date();
    return now.toLocaleDateString("en-CA");
  }

  const todayKey = getLocalDateKey();
  const storageKey = "dailyChallengeState";

  // List of available daily challenges
  const challengePool = [
    { id: 1, icon: "🙌", title: "Say one positive thing to yourself", category: "Mindset" },
    { id: 2, icon: "📚", title: "Read 15 pages", category: "Learning" },
    { id: 3, icon: "🚶", title: "Walk 20 minutes", category: "Health" },
    { id: 4, icon: "💧", title: "Drink 8 glasses of water", category: "Wellness" },
    { id: 5, icon: "📝", title: "Write three things you are grateful for", category: "Mindset" },
    { id: 6, icon: "🎧", title: "Listen to a useful podcast for 10 minutes", category: "Learning" },
    { id: 7, icon: "🧘", title: "Take 5 minutes to breathe and reset", category: "Wellness" },
    { id: 8, icon: "🥗", title: "Choose one healthy meal today", category: "Health" },
    { id: 9, icon: "📖", title: "Learn one new word and use it", category: "Learning" }
  ];

  // Select 3 challenges based on today's date
  function seededSelection(pool, count) {
    const seed = todayKey
      .split("-")
      .join("")
      .split("")
      .reduce((sum, digit) => sum + Number(digit), 0);

    const items = [...pool];

    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = (seed * (i + 3) + i) % (i + 1);
      [items[i], items[j]] = [items[j], items[i]];
    }

    return items.slice(0, count).map((item) => ({ ...item, completed: false }));
  }

  // Load saved challenge state or create a new one for today
  function loadState() {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");

    if (!saved || saved.date !== todayKey || !Array.isArray(saved.challenges)) {
      return { date: todayKey, challenges: seededSelection(challengePool, 3), winnerSubmitted: false };
    }

    if (saved.winnerSubmitted === undefined) {
      saved.winnerSubmitted = false;
    }

    return saved;
  }

  let state = loadState();

  // Load saved player name if it exists
  const savedPlayerName = localStorage.getItem("playerName");

  if (nameInput && savedPlayerName) {
    nameInput.value = savedPlayerName;
  }

  // Save current challenge state
  function saveState() {
    localStorage.setItem(storageKey, JSON.stringify(state));
  }

  // Format today's date for display
  function formatTodayDate() {
    const now = new Date();

    return now
      .toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
      })
      .replace(/, (\d{4})$/, ",\n$1")
      .replace(", ", ",\n");
  }

  // Return message based on completed challenges
  function getMessage(completedCount) {
    if (completedCount === 3) {
      return { text: "Amazing! You completed every challenge for today.", success: true };
    }

    if (completedCount === 2) {
      return { text: "So close! Just one more challenge to finish the day strong.", success: false };
    }

    if (completedCount === 1) {
      return { text: "Nice start! Keep going and complete another one.", success: false };
    }

    return { text: "Ready to start? Pick a challenge and make today count.", success: false };
  }

  // Change progress color based on percentage
  function getProgressColor(progress) {
    if (progress >= 100) return "#22c55e";
    if (progress >= 50) return "#fbbf24";
    return "#ef4444";
  }

  // Return icon color class
  function getIconClass() {
    return "blue";
  }

  // Render challenges and update progress
  function renderChallenges() {
    const completedCount = state.challenges.filter((item) => item.completed).length;

    // Submit winner once all challenges are completed
    if (completedCount === 3 && !state.winnerSubmitted) {
      state.winnerSubmitted = true;
      saveState();
      window.dispatchEvent(new Event("allChallengesCompleted"));
    }

    const progress = Math.round((completedCount / state.challenges.length) * 100);
    const progressColor = getProgressColor(progress);

    if (todayDateText) {
      todayDateText.innerHTML = formatTodayDate().replace(/\n/g, "<br>");
    }

    completedCountEl.textContent = completedCount;

    if (progressPercentEl) {
      progressPercentEl.textContent = `${progress}%`;
      progressPercentEl.style.color = progressColor;
    }

    if (completedNote) {
      if (completedCount === 0) completedNote.textContent = "Not started yet";
      else if (completedCount === 3) completedNote.textContent = "All done today";
      else completedNote.textContent = `${completedCount} of 3 completed`;
    }

    progressFill.style.width = `${progress}%`;
    progressFill.style.background = progressColor;

    const currentMessage = getMessage(completedCount);
    messageBox.textContent = currentMessage.text;
    messageBox.classList.toggle("success", currentMessage.success);

    challengeList.innerHTML = "";

    // Create challenge cards
    state.challenges.forEach((challenge) => {
      const article = document.createElement("article");
      article.className = `challenge-item ${challenge.completed ? "completed" : ""}`;

      article.innerHTML = `
        <div class="challenge-main">
          <div class="icon ${getIconClass(challenge.category)}">${challenge.icon}</div>
          <div class="challenge-text">
            <h3 class="challenge-title">${challenge.title}</h3>
            <span class="challenge-badge">${challenge.category}</span>
          </div>
        </div>
        <button class="btn complete-btn ${challenge.completed ? "done" : ""}" data-id="${challenge.id}">
          ${challenge.completed ? "Completed" : "Complete"}
        </button>
      `;

      challengeList.appendChild(article);
    });

    // Add click event to complete buttons
    document.querySelectorAll(".complete-btn").forEach((button) => {
      button.addEventListener("click", () => {

        // Make sure the user enters a name first
        if (!nameInput || nameInput.value.trim() === "") {
          if (nameError) {
            nameError.style.display = "block";
          }

          if (nameInput) {
            nameInput.style.borderColor = "#ef4444";
            nameInput.focus();
          }

          return;
        }

        // Save player name locally
        localStorage.setItem("playerName", nameInput.value.trim());

        if (nameError) {
          nameError.style.display = "none";
        }

        nameInput.style.borderColor = "#22c55e";

        const id = Number(button.getAttribute("data-id"));
        const target = state.challenges.find((item) => item.id === id);

        if (!target) return;

        // Toggle challenge completion
        target.completed = !target.completed;
        saveState();
        renderChallenges();
      });
    });
  }

  saveState();
  renderChallenges();
}

// Get contact form element
const contactForm = document.getElementById("contactForm");

// Run contact form validation only if form exists
if (contactForm) {

  // Form fields and validation rules
  const fields = {
    firstName: {
      input: document.getElementById("firstName"),
      validate: (value) =>
        /^[A-Za-z\s]{2,}$/.test(value.trim()) ? "" : "Enter a valid first name"
    },
    lastName: {
      input: document.getElementById("lastName"),
      validate: (value) =>
        /^[A-Za-z\s]{2,}$/.test(value.trim()) ? "" : "Enter a valid last name"
    },
    gender: {
      input: document.getElementById("gender"),
      validate: (value) => (value ? "" : "Please select gender")
    },
    mobile: {
      input: document.getElementById("mobile"),
      validate: (value) =>
        /^05\d{8}$/.test(value.trim()) ? "" : "Enter a valid mobile number"
    },
    dateOfBirth: {
      input: document.getElementById("dateOfBirth"),
      validate: (value) => {
        if (!value) return "Please select date of birth";

        const selectedDate = new Date(value);
        const today = new Date();

        if (selectedDate > today) return "Date of birth cannot be in the future";

        return "";
      }
    },
    email: {
      input: document.getElementById("email"),
      validate: (value) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
          ? ""
          : "Enter a valid email address"
    },
    language: {
      input: document.getElementById("language"),
      validate: (value) => (value ? "" : "Please select a language")
    },
    message: {
      input: document.getElementById("message"),
      validate: (value) =>
        value.trim().length >= 10 ? "" : "Message must be at least 10 characters"
    }
  };

  // Create error message element if it does not exist
  function ensureErrorElement(input) {
    let error = input.parentElement.querySelector(".error-text");

    if (!error) {
      error = document.createElement("div");
      error.className = "error-text";
      input.parentElement.appendChild(error);
    }

    return error;
  }

  // Show validation result for one field
  function showValidation(name) {
    const field = fields[name];

    if (!field || !field.input) return true;

    const value = field.input.value;
    const message = field.validate(value);
    const errorEl = ensureErrorElement(field.input);

    if (message) {
      field.input.classList.add("invalid");
      field.input.classList.remove("valid");
      errorEl.textContent = message;
      return false;
    }

    field.input.classList.remove("invalid");
    field.input.classList.add("valid");
    errorEl.textContent = "";
    return true;
  }

  // Add validation events to all fields
  Object.keys(fields).forEach((name) => {
    const { input } = fields[name];

    if (!input) return;

    if (name === "mobile") {
      input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "").slice(0, 10);
        showValidation(name);
      });
    } else {
      input.addEventListener("input", () => showValidation(name));
    }

    input.addEventListener("blur", () => showValidation(name));
  });

  // Stop form submission if there are invalid fields
  contactForm.addEventListener("submit", (event) => {
    const allValid = Object.keys(fields).every((name) => showValidation(name));

    if (!allValid) {
      event.preventDefault();
    }
  });
}

// Reset challenges at 12:00 AM
const DAILY_RESET_DATE_KEY = "dailyResetDate";

// Get today's date key
function getTodayKey() {
  return new Date().toLocaleDateString("en-CA");
}

// Reset saved data when the date changes
function resetAtMidnight() {
  const today = getTodayKey();
  const savedDate = localStorage.getItem(DAILY_RESET_DATE_KEY);

  if (savedDate !== today) {
    localStorage.removeItem("dailyChallengeState");
    localStorage.removeItem("playerName");
    localStorage.setItem(DAILY_RESET_DATE_KEY, today);

    location.reload();
  }
}

// Save today's date and check reset every second
localStorage.setItem(DAILY_RESET_DATE_KEY, getTodayKey());
setInterval(resetAtMidnight, 1000);