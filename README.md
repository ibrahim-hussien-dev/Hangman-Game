# Hangman Game Project

A feature-rich, visually appealing Hangman game built with HTML, CSS, and Vanilla JavaScript (ES5).

## Features
- **Dynamic Category Selection**: Choose from various categories or let the game pick a random one.
- **Interactive Gameplay**: Use the on-screen virtual keyboard or your physical keyboard.
- **Visual Feedback**: Real-time hangman drawing on HTML5 Canvas.
- **Audio Effects**: Sound effects for winning, losing, and guessing (correct/wrong).
- **Responsive Design**: Glassmorphism UI that works on different screen sizes.
- **Game States**: Clear "Win" and "Game Over" modals with custom graphics.

## Project Structure
```
HangmanGame/
├── index.html          # Main game interface
├── css/
│   └── style.css       # Styling and animations
├── js/
│   └── app.js          # Game logic (ES5)
└── assets/
    ├── images/         # Game assets (win.png, lose.png)
    └── audios/         # Sound effects
```

## Setup & Audio Files
The game expects the following audio files in the `assets/audios/` directory. Please ensure you add your own audio files or rename existing ones to match:
1. `win.mp3` - Sound played when winning.
2. `loss.mp3` - Sound played when losing.
3. `correct.mp3` - Sound for a correct guess.
4. `wrong.mp3` - Sound for a wrong guess.

## How to Play
1. Open `index.html` in your browser.
2. Select a category or start with "Random".
3. Guess letters by clicking them or typing on your keyboard.
4. You have **8 attempts** to guess the word before the stickman is fully drawn!

## Technologies
- HTML5
- CSS3 (Variables, Flexbox, Animations)
- JavaScript (ECMAScript 5)

## Developer Notes
- The code uses `var` and `function` declarations to maintain ES5 compatibility.
- Logic is structured with separate functions for strict separation of concerns (Rendering vs Logic).
