// AI Opponent Logic

class AIOpponent {
    constructor() {
        this.difficulty = 'novice';
    }

    // Set difficulty level
    setDifficulty(difficulty) {
        this.difficulty = difficulty;
    }

    // Make AI moves for the turn
    makeMoves(gameState) {
        if (gameState.gameOver) return;

        const ai = gameState.opponent;
        let movesMade = 0;
        const maxMoves = this.difficulty === 'expert' ? 10 : 5;

        // Phase 1: Play units from hand
        while (movesMade < maxMoves && ai.currentMana > 0 && ai.hand.length > 0) {
            const playableCards = this.getPlayableCards(ai);
            
            if (playableCards.length === 0) break;

            // Choose which card to play based on difficulty
            let chosenCard;
            if (this.difficulty === 'novice') {
                // Random playable card
                chosenCard = playableCards[Math.floor(Math.random() * playableCards.length)];
            } else {
                // Expert: Choose best card based on strategy
                chosenCard = this.chooseBestCard(playableCards, gameState);
            }

            // Play the card
            const handIndex = ai.hand.findIndex(c => c.instanceId === chosenCard.instanceId);
            if (handIndex !== -1) {
                gameState.playCard('opponent', handIndex, null);
                movesMade++;
                
                // Small delay between plays for visual effect
                if (movesMade < maxMoves) {
                    setTimeout(() => {}, 500);
                }
            } else {
                break;
            }
        }

        // Phase 2: Attack with units on board
        setTimeout(() => {
            this.performAttacks(gameState);
        }, 500);

        // Phase 3: End turn after attacks
        setTimeout(() => {
            this.endAITurn(gameState);
        }, 1500);
    }

    // Get cards that can be played with current mana
    getPlayableCards(ai) {
        return ai.hand.filter(card => card.manaCost <= ai.currentMana);
    }

    // Choose best card to play (expert mode)
    chooseBestCard(playableCards, gameState) {
        // Score each card based on multiple factors
        const scoredCards = playableCards.map(card => {
            let score = 0;

            if (card.type === 'unit') {
                // Value stats relative to cost
                const statSum = (card.attack || card.currentAttack) + (card.health || card.currentHealth);
                score = statSum / card.manaCost;

                // Bonus for abilities
                if (card.ability) score += 2;

                // Bonus for charge/immediate impact
                if (card.ability && card.ability.includes('Charge')) score += 3;

                // Prefer lower cost early, higher cost when we have mana
                if (gameState.opponent.currentMana >= 7 && card.manaCost >= 6) {
                    score += 2;
                }
            } else if (card.type === 'spell') {
                // Spells that draw cards are valuable
                if (card.effect && card.effect.includes('draw')) {
                    score = 5;
                }
                // Removal spells scale with board state
                else if (card.effect && card.effect.includes('damage')) {
                    score = gameState.player.board.length > 0 ? 4 : 2;
                }
                else {
                    score = 3;
                }
            } else if (card.type === 'trap') {
                // Traps are always decent value
                score = 3;
            }

            return { card, score };
        });

        // Sort by score and pick the best
        scoredCards.sort((a, b) => b.score - a.score);
        return scoredCards[0].card;
    }

    // Perform attacks with AI units
    performAttacks(gameState) {
        const aiBoard = gameState.opponent.board;
        const playerBoard = gameState.player.board;

        aiBoard.forEach((attacker, idx) => {
            if (!attacker.canAttack || attacker.currentAttack <= 0) return;

            // Determine target based on difficulty
            let target;
            if (this.difficulty === 'novice') {
                // Novice: Random attacks or face
                if (playerBoard.length > 0 && Math.random() > 0.5) {
                    target = { type: 'unit', index: Math.floor(Math.random() * playerBoard.length) };
                } else {
                    target = { type: 'face' };
                }
            } else {
                // Expert: Strategic targeting
                target = this.chooseAttackTarget(attacker, gameState);
            }

            // Execute attack
            if (target) {
                attacker.canAttack = false;
                
                if (target.type === 'face') {
                    gameState.damagePlayer('player', attacker.currentAttack);
                } else if (target.type === 'unit') {
                    const defender = playerBoard[target.index];
                    if (defender) {
                        // Combat damage
                        defender.currentHealth -= attacker.currentAttack;
                        attacker.currentHealth -= defender.currentAttack;

                        // Handle deaths
                        if (defender.currentHealth <= 0) {
                            playerBoard.splice(target.index, 1);
                            gameState.player.graveyard.push(defender);
                        }
                        if (attacker.currentHealth <= 0) {
                            aiBoard.splice(idx, 1);
                            gameState.opponent.graveyard.push(attacker);
                        }
                    }
                }
            }
        });
    }

    // Choose optimal attack target (expert mode)
    chooseAttackTarget(attacker, gameState) {
        const playerBoard = gameState.player.board;
        
        // Check for taunts first
        const tauntUnits = playerBoard.filter(u => u.ability && u.ability.includes('Taunt'));
        if (tauntUnits.length > 0) {
            // Must attack taunt - pick weakest
            const weakestTaunt = tauntUnits.reduce((min, u, i) => 
                u.currentHealth < min.currentHealth ? u : min, tauntUnits[0]);
            const index = playerBoard.indexOf(weakestTaunt);
            return { type: 'unit', index };
        }

        // No taunts - decide between face and units
        // If we can lethal, go face
        const playerHealth = gameState.player.health;
        if (playerHealth <= attacker.currentAttack) {
            return { type: 'face' };
        }

        // If enemy has strong unit, consider trading
        const threateningUnits = playerBoard.filter(u => 
            (u.currentAttack || u.attack) >= attacker.currentHealth
        );

        if (threateningUnits.length > 0) {
            // Trade into threatening unit if favorable
            const tradeTarget = threateningUnits.find(u => 
                (u.currentHealth || u.health) <= attacker.currentAttack
            );
            if (tradeTarget) {
                const index = playerBoard.indexOf(tradeTarget);
                return { type: 'unit', index };
            }
        }

        // Otherwise go face
        return { type: 'face' };
    }

    // End AI turn and pass back to player
    endAITurn(gameState) {
        gameState.startPlayerTurn();
    }

    // Tutorial-specific AI behavior
    makeTutorialMoves(gameState, tutorialLevel) {
        const ai = gameState.opponent;

        switch (tutorialLevel) {
            case 1:
                // Tutorial 1: Just play one low-cost card
                if (ai.hand.length > 0 && ai.currentMana >= 1) {
                    const lowCost = ai.hand.find(c => c.manaCost <= 2);
                    if (lowCost) {
                        const handIndex = ai.hand.indexOf(lowCost);
                        gameState.playCard('opponent', handIndex, null);
                    }
                }
                break;

            case 2:
                // Tutorial 2: Play a unit and attack
                if (ai.board.length > 0) {
                    ai.board.forEach(attacker => {
                        if (attacker.canAttack) {
                            attacker.canAttack = false;
                            gameState.damagePlayer('player', attacker.currentAttack);
                        }
                    });
                }
                break;

            case 3:
                // Tutorial 3: Use a spell
                const spell = ai.hand.find(c => c.type === 'spell');
                if (spell && ai.currentMana >= spell.manaCost) {
                    const handIndex = ai.hand.indexOf(spell);
                    gameState.playCard('opponent', handIndex, { type: 'face' });
                }
                break;
        }

        setTimeout(() => {
            gameState.startPlayerTurn();
        }, 1000);
    }
}

// Global AI instance
const aiOpponent = new AIOpponent();
