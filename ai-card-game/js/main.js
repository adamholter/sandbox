// Main Game Controller

class GameController {
    constructor() {
        this.currentScreen = 'main-menu';
        this.selectedDifficulty = 'novice';
        this.isTutorialMode = false;
        this.tutorialLevel = 0;
        
        this.initEventListeners();
        this.initSettings();
    }

    // Initialize all event listeners
    initEventListeners() {
        // Main Menu buttons
        document.getElementById('btn-play').addEventListener('click', () => {
            audioSystem.playSFX('click');
            this.showScreen('play-screen');
        });

        document.getElementById('btn-tutorial').addEventListener('click', () => {
            audioSystem.playSFX('click');
            this.showScreen('tutorial-screen');
        });

        document.getElementById('btn-learn').addEventListener('click', () => {
            audioSystem.playSFX('click');
            this.showScreen('learn-screen');
        });

        document.getElementById('btn-settings').addEventListener('click', () => {
            audioSystem.playSFX('click');
            this.showScreen('settings-screen');
        });

        // Back buttons
        document.getElementById('btn-back-from-learn').addEventListener('click', () => {
            audioSystem.playSFX('click');
            this.showScreen('main-menu');
        });

        document.getElementById('btn-back-from-tutorial').addEventListener('click', () => {
            audioSystem.playSFX('click');
            this.showScreen('main-menu');
        });

        document.getElementById('btn-back-from-play').addEventListener('click', () => {
            audioSystem.playSFX('click');
            this.showScreen('main-menu');
        });

        document.getElementById('btn-back-from-settings').addEventListener('click', () => {
            audioSystem.playSFX('click');
            this.showScreen('main-menu');
        });

        // Tutorial level selection
        document.querySelectorAll('.tutorial-level').forEach(level => {
            level.addEventListener('click', (e) => {
                const lvl = parseInt(e.currentTarget.dataset.level);
                audioSystem.playSFX('click');
                this.startTutorial(lvl);
            });
        });

        // Difficulty selection
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const diff = e.currentTarget.dataset.difficulty;
                audioSystem.playSFX('click');
                this.selectedDifficulty = diff;
                this.startGame(diff, false, 0);
            });
        });

        // End turn button
        document.getElementById('end-turn-btn').addEventListener('click', () => {
            if (gameState.isPlayerTurn && !gameState.gameOver) {
                audioSystem.playSFX('click');
                gameState.endTurn();
                gameRenderer.render(gameState);
            }
        });

        // Opponent face click (for attacking)
        document.querySelector('.opponent-avatar').addEventListener('click', () => {
            gameRenderer.onOpponentFaceClick();
        });

        document.getElementById('opponent-health').addEventListener('click', () => {
            gameRenderer.onOpponentFaceClick();
        });

        // Game over buttons
        document.getElementById('btn-play-again').addEventListener('click', () => {
            audioSystem.playSFX('click');
            this.startGame(this.selectedDifficulty, this.isTutorialMode, this.tutorialLevel);
        });

        document.getElementById('btn-menu-from-gameover').addEventListener('click', () => {
            audioSystem.playSFX('click');
            this.showScreen('main-menu');
        });

        // Tutorial next button
        document.getElementById('tutorial-next').addEventListener('click', () => {
            audioSystem.playSFX('click');
            tutorialSystem.nextStep();
        });
    }

    // Initialize settings controls
    initSettings() {
        const masterVolume = document.getElementById('master-volume');
        const sfxVolume = document.getElementById('sfx-volume');
        const musicVolume = document.getElementById('music-volume');

        masterVolume.addEventListener('input', (e) => {
            const value = e.target.value;
            document.getElementById('volume-display').textContent = `${value}%`;
            audioSystem.setMasterVolume(value);
        });

        sfxVolume.addEventListener('input', (e) => {
            const value = e.target.value;
            document.getElementById('sfx-display').textContent = `${value}%`;
            audioSystem.setSFXVolume(value);
        });

        musicVolume.addEventListener('input', (e) => {
            const value = e.target.value;
            document.getElementById('music-display').textContent = `${value}%`;
            audioSystem.setMusicVolume(value);
        });
    }

    // Show a specific screen
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
        this.currentScreen = screenId;
    }

    // Start a tutorial
    startTutorial(level) {
        this.isTutorialMode = true;
        this.tutorialLevel = level;
        this.selectedDifficulty = 'novice';
        
        // Start the game
        this.startGame('novice', true, level);
        
        // Start tutorial after a brief delay
        setTimeout(() => {
            tutorialSystem.startLevel(level);
        }, 500);
    }

    // Start a new game
    startGame(difficulty, isTutorial = false, tutorialLevel = 0) {
        // Hide all screens and show game screen
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById('game-screen').classList.add('active');
        
        // Initialize game state
        gameState.initGame(difficulty, isTutorial, tutorialLevel);
        
        // Set AI difficulty
        aiOpponent.setDifficulty(difficulty);
        
        // Render initial state
        gameRenderer.render(gameState);
        
        // Play turn start sound
        audioSystem.playSFX('turnStart');
        
        // If tutorial mode, the first step will guide the player
        if (isTutorial) {
            console.log('Tutorial mode started, level:', tutorialLevel);
        }
    }

    // Handle game over
    handleGameOver(winner) {
        gameRenderer.showGameOver(winner);
        this.showScreen('gameover-screen');
    }
}

// Check for game over periodically
function checkGameOver() {
    if (gameState.gameOver && !document.getElementById('gameover-screen').classList.contains('active')) {
        gameController.handleGameOver(gameState.winner);
    }
    requestAnimationFrame(checkGameOver);
}

// Initialize the game controller
const gameController = new GameController();

// Start the game over checker
checkGameOver();

// Make opponent face clickable for attacks
document.addEventListener('DOMContentLoaded', () => {
    // Additional setup if needed
    console.log('AI Model Clash loaded successfully!');
});
