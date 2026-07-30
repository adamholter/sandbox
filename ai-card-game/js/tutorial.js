// Tutorial System

class TutorialSystem {
    constructor() {
        this.levels = {
            1: {
                title: "The Basics",
                steps: [
                    {
                        message: "Welcome to AI Model Clash! This is a trading card game where you summon AI models to battle. Let's learn the basics!",
                        highlight: null,
                        action: null
                    },
                    {
                        message: "Each player starts with 30 Health. Reduce your opponent's Health to 0 to win!",
                        highlight: 'opponent-health',
                        action: null
                    },
                    {
                        message: "You use Mana (blue crystals) to play cards. Each turn you gain 1 mana crystal, up to 10 maximum.",
                        highlight: 'player-mana',
                        action: null
                    },
                    {
                        message: "Cards in your hand show their mana cost in the top-left corner. Click on a card to see its details.",
                        highlight: 'player-hand',
                        action: 'selectCard'
                    },
                    {
                        message: "Great! Now try playing a card from your hand by clicking on it. Cards cost mana to play.",
                        highlight: 'player-hand',
                        action: 'playCard'
                    },
                    {
                        message: "Excellent! You've played your first AI model. Units stay on the board and can attack next turn.",
                        highlight: 'player-board',
                        action: null
                    },
                    {
                        message: "Now let's end your turn by clicking the 'End Turn' button. This passes the turn to your opponent.",
                        highlight: 'end-turn-btn',
                        action: 'endTurn'
                    }
                ]
            },
            2: {
                title: "Combat Training",
                steps: [
                    {
                        message: "Welcome to Combat Training! Now let's learn how to attack with your units.",
                        highlight: null,
                        action: null
                    },
                    {
                        message: "Units on your board can attack once per turn. They have Attack (red sword) and Health (green heart) stats.",
                        highlight: 'player-board',
                        action: null
                    },
                    {
                        message: "Click on one of your units to select it for attacking. Units that can attack will glow green.",
                        highlight: 'player-board',
                        action: 'selectUnit'
                    },
                    {
                        message: "Now click on the enemy or an enemy unit to attack! Attacking deals damage equal to your Attack stat.",
                        highlight: 'opponent-board',
                        action: 'attack'
                    },
                    {
                        message: "When your unit attacks an enemy unit, both take damage! If a unit's Health reaches 0, it's destroyed.",
                        highlight: null,
                        action: null
                    },
                    {
                        message: "You can also attack the opponent directly if they have no units with Taunt. This reduces their Health!",
                        highlight: 'opponent-health',
                        action: null
                    },
                    {
                        message: "Try attacking with all your units this turn, then end your turn when ready.",
                        highlight: 'player-board',
                        action: 'attackAndEnd'
                    }
                ]
            },
            3: {
                title: "Advanced Tactics",
                steps: [
                    {
                        message: "Welcome to Advanced Tactics! Let's learn about spells and traps.",
                        highlight: null,
                        action: null
                    },
                    {
                        message: "Spell cards (purple border) have one-time effects like damage, healing, or drawing cards.",
                        highlight: 'player-hand',
                        action: null
                    },
                    {
                        message: "Trap cards (green border) are placed face-down and activate when certain conditions are met.",
                        highlight: null,
                        action: null
                    },
                    {
                        message: "Look at your hand - do you see any spell cards? Try playing one to see its effect!",
                        highlight: 'player-hand',
                        action: 'playSpell'
                    },
                    {
                        message: "Spells can target units, the enemy player, or affect your own units. Read the card description carefully.",
                        highlight: null,
                        action: null
                    },
                    {
                        message: "Remember to manage your mana wisely. Sometimes it's better to save mana for your opponent's turn.",
                        highlight: 'player-mana',
                        action: null
                    },
                    {
                        message: "You've completed all tutorials! You're now ready to play against the AI. Good luck!",
                        highlight: null,
                        action: 'complete'
                    }
                ]
            }
        };

        this.currentLevel = 0;
        this.currentStep = 0;
        this.active = false;
    }

    // Start a tutorial level
    startLevel(level) {
        this.currentLevel = level;
        this.currentStep = 0;
        this.active = true;
        
        const levelData = this.levels[level];
        if (levelData && levelData.steps.length > 0) {
            this.showStep(0);
        }
    }

    // Show a specific step
    showStep(stepIndex) {
        const levelData = this.levels[this.currentLevel];
        if (!levelData || stepIndex >= levelData.steps.length) {
            this.complete();
            return;
        }

        const step = levelData.steps[stepIndex];
        this.currentStep = stepIndex;

        // Update UI
        document.getElementById('tutorial-title').textContent = levelData.title;
        document.getElementById('tutorial-message').textContent = step.message;
        
        // Highlight elements if specified
        this.clearHighlights();
        if (step.highlight) {
            this.highlightElement(step.highlight);
        }

        // Show overlay
        document.getElementById('tutorial-overlay').classList.add('active');
    }

    // Go to next step
    nextStep() {
        this.showStep(this.currentStep + 1);
    }

    // Check if current action matches expected action
    checkAction(actionType, data) {
        if (!this.active) return false;

        const levelData = this.levels[this.currentLevel];
        const currentStepData = levelData.steps[this.currentStep];

        if (currentStepData.action === actionType) {
            // Action matches, advance to next step
            setTimeout(() => this.nextStep(), 500);
            return true;
        }

        return false;
    }

    // Highlight an element
    highlightElement(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.style.boxShadow = '0 0 30px var(--primary-color)';
            element.style.transition = 'all 0.3s ease';
        }
    }

    // Clear all highlights
    clearHighlights() {
        document.querySelectorAll('*').forEach(el => {
            el.style.boxShadow = '';
        });
    }

    // Complete tutorial
    complete() {
        this.active = false;
        this.clearHighlights();
        document.getElementById('tutorial-overlay').classList.remove('active');
        
        // Show completion message
        alert(`Tutorial ${this.currentLevel} Complete! Great job learning the game!`);
    }

    // Hide overlay
    hide() {
        document.getElementById('tutorial-overlay').classList.remove('active');
        this.active = false;
    }
}

// Global tutorial instance
const tutorialSystem = new TutorialSystem();
