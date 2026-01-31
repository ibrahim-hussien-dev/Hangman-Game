/**
 * Hangman Game Application
 * Built with vanilla JavaScript (ES5 compatible)
 *
 * Features:
 * - Category selection
 * - 8 Attempts
 * - Interactive Canvas Drawing
 * - Audio Feedback
 * - Professional UI
 */

// --- Global Variables ---

// Game Configuration
var MAX_ATTEMPTS = 8;
var attempts = 0;
var gameScore = 0;
var currentWord = "";
var currentCategory = "";
var guessedLetters = [];
var gameActive = false;
var categories = {}; // Will be populated from JSON

// DOM Elements
var wordDisplay = document.getElementById("word-display");
var messageArea = document.getElementById("message-area");
var keyboardContainer = document.getElementById("keyboard");
var canvas = document.getElementById("hangman-canvas");
var ctx = canvas.getContext("2d");
var scoreDisplay = document.getElementById("score");
var categoryDisplay = document.getElementById("category-display");
var categorySelect = document.getElementById("category-select");
var modal = document.getElementById("game-modal");
var modalTitle = document.getElementById("modal-title");
var modalMessage = document.getElementById("modal-message");
var modalImg = document.getElementById("modal-img");
var revealedWordSpan = document.getElementById("revealed-word");
var restartBtn = document.getElementById("restart-btn");

// Audio Elements
var audioWin = document.getElementById("audio-win");
var audioLoss = document.getElementById("audio-loss");
var audioCorrect = document.getElementById("audio-correct");
var audioWrong = document.getElementById("audio-wrong");

// --- Initialization ---

window.onload = function () {
  loadCategories();

  // Event Listener for Category Change
  categorySelect.addEventListener("change", function () {
    initGame();
    // Reset score when changing category manually? Optional.
    // gameScore = 0;
    updateScoreDisplay();
  });

  // Event Listener for Physical Keyboard
  document.addEventListener("keydown", handleKeyPress);

  // Event Listener for Restart Button
  restartBtn.addEventListener("click", function () {
    closeModal();
    initGame();
  });
};

/**
 * Fetches categories from the local JSON file
 */
function loadCategories() {
  fetch("data/categories.json")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP error " + response.status);
      }
      return response.json();
    })
    .then(function (data) {
      categories = data;
      populateCategoryDropdown();
      initGame();
    })
    .catch(function (error) {
      console.error("Failed to load categories:", error);
      messageArea.innerHTML =
        "Error loading data. <br>Please use a Local Server (CORS restriction).";
      messageArea.style.color = "var(--danger-color)";

      // Fallback data if fetch fails (e.g. file:// protocol)
      categories = {
        demo: ["hangman", "javascript", "browser"],
      };
      populateCategoryDropdown();
      initGame();
    });
}

/**
 * Populates the select dropdown dynamically
 */
function populateCategoryDropdown() {
  categorySelect.innerHTML = '<option value="random">Random Category</option>';
  var keys = Object.keys(categories);

  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    var option = document.createElement("option");
    option.value = key;
    // Capitalize first letter
    option.textContent = key.charAt(0).toUpperCase() + key.slice(1);
    categorySelect.appendChild(option);
  }
}

/**
 * Initializes or resets the game state
 */
function initGame() {
  // Reset game state
  attempts = 0;
  guessedLetters = [];
  gameActive = true;

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGallows(); // Draw initial stand

  // Select Word
  selectDetails();

  // Update UI
  renderWord();
  generateKeyboard();
  messageArea.textContent = "Good luck! Guess the word.";
  messageArea.style.color = "#94a3b8";
}

/**
 * Selects a category and a random word
 */
function selectDetails() {
  var selectedCategory = categorySelect.value;

  // Handle Random Category
  if (selectedCategory === "random") {
    var keys = Object.keys(categories);
    var randomKeyIndex = Math.floor(Math.random() * keys.length);
    currentCategory = keys[randomKeyIndex];
  } else {
    currentCategory = selectedCategory;
  }

  // Capitalize category for display
  var displayCat =
    currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1);
  categoryDisplay.textContent = "Category: " + displayCat;

  updateScoreDisplay();

  // Pick random word from category
  var wordList = categories[currentCategory];
  var randomWordIndex = Math.floor(Math.random() * wordList.length);
  currentWord = wordList[randomWordIndex].toUpperCase();

  console.log("Secret Word: " + currentWord); // Debugging
}

/**
 * Renders the word with underscores or revealed letters
 */
function renderWord() {
  var displayHTML = "";
  var isWin = true;

  for (var i = 0; i < currentWord.length; i++) {
    var char = currentWord[i];
    if (guessedLetters.indexOf(char) !== -1 || char === " ") {
      displayHTML += '<span class="letter">' + char + "</span>";
    } else {
      displayHTML += '<span class="letter">_</span>';
      isWin = false;
    }
  }

  wordDisplay.innerHTML = displayHTML;

  // Check Win Condition here to ensure it triggers after render
  if (isWin && gameActive) {
    handleWin();
  }
}

/**
 * Generates the virtual keyboard buttons A-Z
 */
function generateKeyboard() {
  keyboardContainer.innerHTML = ""; // Clear existing

  // ASCII codes for A-Z are 65-90
  for (var i = 65; i <= 90; i++) {
    var char = String.fromCharCode(i);
    var btn = document.createElement("button");
    btn.textContent = char;
    btn.className = "key";
    btn.setAttribute("data-key", char);

    // Check if letter was already guessed (for restarts mostly, or validation)
    if (guessedLetters.indexOf(char) !== -1) {
      btn.disabled = true;
      // Add style based on if it's in the word or not
      if (currentWord.indexOf(char) !== -1) {
        btn.classList.add("correct");
      } else {
        btn.classList.add("wrong");
      }
    }

    // Add Click Event using Closure to capture 'char'
    (function (c) {
      btn.onclick = function () {
        handleGuess(c);
      };
    })(char);

    keyboardContainer.appendChild(btn);
  }
}

/**
 * Handles Global Key Press Events
 */
function handleKeyPress(e) {
  if (!gameActive) return;

  // Normalize input to uppercase
  var key = e.key.toUpperCase();

  // Check if it's a letter A-Z
  if (key.match(/^[A-Z]$/)) {
    handleGuess(key);
  }
}

/**
 * Core Game Logic: Processing a user's guess
 * @param {string} letter - The letter being guessed
 */
function handleGuess(letter) {
  // Validation: Check if game is active and letter not already guessed
  if (!gameActive || guessedLetters.indexOf(letter) !== -1) {
    return;
  }

  guessedLetters.push(letter);

  // Disable the button visually
  var btn = document.querySelector('button[data-key="' + letter + '"]');
  if (btn) btn.disabled = true;

  if (currentWord.indexOf(letter) !== -1) {
    // Correct Guess
    if (btn) btn.classList.add("correct");
    messageArea.textContent = "Correct!";
    messageArea.style.color = "var(--success-color)";
    playSound(audioCorrect);
    renderWord(); // This will also check for win
  } else {
    // Wrong Guess
    if (btn) btn.classList.add("wrong");
    attempts++;
    messageArea.textContent =
      "Wrong! Arguments left: " + (MAX_ATTEMPTS - attempts);
    messageArea.style.color = "var(--danger-color)";
    playSound(audioWrong);

    drawHangman(attempts);

    if (attempts >= MAX_ATTEMPTS) {
      handleLoss();
    }
  }
}

/**
 * Handles Game Win Scenario
 */
function handleWin() {
  gameActive = false;
  gameScore += 10; // +10 points for a win
  updateScoreDisplay();
  messageArea.textContent = "You Won!";
  playSound(audioWin);
  showModal(true);
}

/**
 * Handles Game Loss Scenario
 */
function handleLoss() {
  gameActive = false;
  gameScore = 0; // Reset score on loss
  updateScoreDisplay();
  messageArea.textContent = "Game Over!";
  playSound(audioLoss);
  showModal(false);
}

function updateScoreDisplay() {
  scoreDisplay.textContent = "Score: " + gameScore;
}

/**
 * Audio Helper
 */
function playSound(audioElement) {
  if (audioElement && audioElement.play) {
    audioElement.currentTime = 0;
    // Attempt to play, catch errors if user hasn't interacted yet
    try {
      audioElement.play();
    } catch (e) {
      console.log("Audio play failed (interaction required):", e);
    }
  }
}

// --- Canvas Drawing Logic ---

/**
 * Draws the initial gallows stand
 */
function drawGallows() {
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.beginPath();

  // Base
  ctx.moveTo(50, 350);
  ctx.lineTo(250, 350);

  // Vertical Pole
  ctx.moveTo(100, 350);
  ctx.lineTo(100, 50);

  // Top Horizontal
  ctx.lineTo(200, 50);

  // Rope
  ctx.lineTo(200, 80);

  ctx.stroke();
}

/**
 * Draws hangman parts based on attempts
 * @param {number} step - Current number of wrong guesses
 */
function drawHangman(step) {
  ctx.strokeStyle = "#ff4444"; // Red color for body parts
  ctx.lineWidth = 4;
  ctx.beginPath();

  switch (step) {
    case 1: // Head
      ctx.arc(200, 110, 30, 0, Math.PI * 2);
      break;
    case 2: // Body
      ctx.moveTo(200, 140);
      ctx.lineTo(200, 260);
      break;
    case 3: // Left Arm
      ctx.moveTo(200, 160);
      ctx.lineTo(160, 200);
      break;
    case 4: // Right Arm
      ctx.moveTo(200, 160);
      ctx.lineTo(240, 200);
      break;
    case 5: // Left Leg
      ctx.moveTo(200, 260);
      ctx.lineTo(170, 320);
      break;
    case 6: // Right Leg
      ctx.moveTo(200, 260);
      ctx.lineTo(230, 320);
      break;
    case 7: // Eyes (X X)
      ctx.font = "20px Arial";
      ctx.fillStyle = "#ff4444";
      ctx.fillText("x", 190, 115);
      ctx.fillText("x", 205, 115);
      break;
    case 8: // Frown
      ctx.beginPath();
      ctx.arc(200, 130, 10, Math.PI, 0); // Frown
      break;
  }

  ctx.stroke();
}

// --- Modal Logic ---

/**
 * Shows the Win/Loss Modal
 * @param {boolean} isWin - true if won, false if lost
 */
function showModal(isWin) {
  modal.classList.remove("hidden");
  modal.classList.add("show"); // Trigger animation (css)

  // Ensure display block
  modal.style.display = "flex";
  modal.style.opacity = "1";
  modal.style.visibility = "visible";

  if (isWin) {
    modalTitle.textContent = "Congratulations!";
    modalTitle.style.color = "var(--success-color)";
    modalMessage.innerHTML = "You guessed the word correctly!";
    modalImg.src = "assets/images/win.png";
  } else {
    modalTitle.textContent = "Game Over";
    modalTitle.style.color = "var(--danger-color)";
    modalMessage.innerHTML =
      'The word was: <span id="revealed-word" style="color:var(--accent-color); font-weight:bold">' +
      currentWord +
      "</span>";
    modalImg.src = "assets/images/lose.png";
  }
}

function closeModal() {
  modal.classList.remove("show");
  modal.classList.add("hidden");
  // setTimeout to allow transition if needed, but display none is immediate
  modal.style.display = "none";
}
