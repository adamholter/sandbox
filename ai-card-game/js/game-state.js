// Game State Management

class GameState {
    constructor() {
        this.reset();
    }

    reset() {
        // Player state
        this.player = {
            health: 30,
            maxMana: 1,
            currentMana: 1,
            hand: [],
            board: [],
            deck: [],
            graveyard: [],
            traps: []
        };

        // Opponent state
        this.opponent = {
            health: 30,
            maxMana: 1,
            currentMana: 1,
            hand: [],
            board: [],
            deck: [],
            graveyard: [],
            traps: []
        };

        // Game state
        this.turn = 1;
        this.isPlayerTurn = true;
        this.gameOver = false;
        this.winner = null;
        this.difficulty = 'novice';
        this.isTutorial = false;
        this.tutorialLevel = 0;
        this.selectedCard = null;
        this.attackingUnit = null;
        this.canEndTurn = false;
        this.firstTurnBonus = false;
    }

    // Initialize a new game
    initGame(difficulty, isTutorial = false, tutorialLevel = 0) {
        this.reset();
        this.difficulty = difficulty;
        this.isTutorial = isTutorial;
        this.tutorialLevel = tutorialLevel;

        // Create decks
        this.player.deck = createDeck(difficulty);
        this.opponent.deck = createDeck(difficulty);

        // Draw initial hands (3 cards for first player with bonus)
        for (let i = 0; i < 3; i++) {
            this.drawCard('player');
            this.drawCard('opponent');
        }

        // First turn bonus: player draws extra card and has 1 extra mana
        this.player.maxMana = 2;
        this.player.currentMana = 2;
        this.drawCard('player');
        this.firstTurnBonus = true;

        return this;
    }

    // Draw a card for a player
    drawCard(who) {
        const target = who === 'player' ? this.player : this.opponent;
        
        if (target.deck.length > 0 && target.hand.length < 10) {
            const card = target.deck.pop();
            target.hand.push(card);
            return card;
        }
        return null;
    }

    // Play a card from hand
    playCard(who, cardIndex, targetData = null) {
        const actor = who === 'player' ? this.player : this.opponent;
        const card = actor.hand[cardIndex];

        if (!card || card.manaCost > actor.currentMana) {
            return false;
        }

        // Pay mana cost
        actor.currentMana -= card.manaCost;

        // Remove from hand
        actor.hand.splice(cardIndex, 1);

        // Process based on card type
        if (card.type === 'unit') {
            // Add to board with summoning sickness (can't attack first turn)
            const unitOnBoard = {
                ...card,
                currentAttack: card.attack,
                currentHealth: card.health,
                canAttack: false,
                justPlayed: true
            };
            actor.board.push(unitOnBoard);
            
            // Trigger on-play abilities
            this.triggerAbility(who, unitOnBoard, targetData);
        } else if (card.type === 'spell') {
            // Cast spell effect
            this.castSpell(who, card, targetData);
            // Spell goes to graveyard after casting
            actor.graveyard.push(card);
        } else if (card.type === 'trap') {
            // Set trap face-down
            actor.traps.push({
                ...card,
                triggered: false
            });
        }

        return true;
    }

    // Cast a spell
    castSpell(who, spell, targetData) {
        console.log(`Casting spell: ${spell.name}`, targetData);
        
        switch (spell.effect) {
            case 'damage_all_text_only_3':
                const enemy = who === 'player' ? this.opponent : this.player;
                enemy.board.forEach(unit => {
                    if (unit.modalities && unit.modalities.length === 1 && unit.modalities[0] === 'text') {
                        this.damageUnit(who === 'player' ? 'opponent' : 'player', unit, 3);
                    }
                });
                break;

            case 'buff_attack_3_health_2':
                if (targetData !== null && targetData.boardIndex !== undefined) {
                    const target = who === 'player' ? this.player.board[targetData.boardIndex] : this.opponent.board[targetData.boardIndex];
                    if (target) {
                        target.currentAttack += 3;
                        target.currentHealth += 2;
                    }
                }
                break;

            case 'draw_3_discard_excess':
                for (let i = 0; i < 3; i++) {
                    this.drawCard(who);
                }
                // Handle discard if over 10 cards (simplified)
                break;

            case 'gain_mana_3_temp':
                actor.currentMana = Math.min(actor.currentMana + 3, 10);
                break;

            case 'reduce_hand_cost_2':
                // Handled in render/cost calculation
                break;

            case 'counter_or_bounce':
                // Simplified: return random enemy unit to hand
                const enemyBoard = who === 'player' ? this.opponent.board : this.player.board;
                if (enemyBoard.length > 0) {
                    const idx = Math.floor(Math.random() * enemyBoard.length);
                    const unit = enemyBoard.splice(idx, 1)[0];
                    const enemy = who === 'player' ? this.opponent : this.player;
                    enemy.hand.push(unit);
                }
                break;

            case 'double_stats_permanent':
                if (targetData !== null && targetData.boardIndex !== undefined) {
                    const target = who === 'player' ? this.player.board[targetData.boardIndex] : this.opponent.board[targetData.boardIndex];
                    if (target) {
                        target.currentAttack *= 2;
                        target.currentHealth *= 2;
                    }
                }
                break;

            case 'summon_copy_opensource':
                const deck = who === 'player' ? this.player.deck : this.opponent.deck;
                const opensourceCards = deck.filter(c => c.openSource && c.type === 'unit');
                if (opensourceCards.length > 0) {
                    const copy = {...opensourceCards[Math.floor(Math.random() * opensourceCards.length)]};
                    copy.instanceId = `${copy.id}-${Date.now()}-copy`;
                    actor.board.push({
                        ...copy,
                        currentAttack: copy.attack,
                        currentHealth: copy.health,
                        canAttack: false,
                        justPlayed: true
                    });
                }
                break;

            case 'conditional_damage_5_10':
                if (targetData !== null && targetData.type === 'unit' && targetData.boardIndex !== undefined) {
                    const enemy = who === 'player' ? this.opponent : this.player;
                    const target = enemy.board[targetData.boardIndex];
                    if (target) {
                        const damage = target.currentHealth < 5 ? 10 : 5;
                        this.damageUnit(who === 'player' ? 'opponent' : 'player', target, damage);
                    }
                } else if (targetData !== null && targetData.type === 'face') {
                    const enemy = who === 'player' ? this.opponent : this.player;
                    this.damagePlayer(who === 'player' ? 'opponent' : 'player', 5);
                }
                break;

            case 'summon_two_2_2_charge':
                for (let i = 0; i < 2; i++) {
                    actor.board.push({
                        id: `agent-token-${Date.now()}-${i}`,
                        name: 'Agent Token',
                        type: 'unit',
                        icon: '🤖',
                        currentAttack: 2,
                        currentHealth: 2,
                        attack: 2,
                        health: 2,
                        canAttack: true,
                        justPlayed: false,
                        archetype: 'Universal'
                    });
                }
                break;

            case 'damage_equals_highest_int':
                const highestInt = actor.board.reduce((max, unit) => 
                    Math.max(max, unit.intelligence || 0), 0);
                const enemyBoard = who === 'player' ? this.opponent.board : this.player.board;
                if (enemyBoard.length > 0 && targetData !== null && targetData.boardIndex !== undefined) {
                    const target = enemyBoard[targetData.boardIndex];
                    if (target) {
                        this.damageUnit(who === 'player' ? 'opponent' : 'player', target, highestInt);
                    }
                }
                break;

            default:
                console.log('Unknown spell effect:', spell.effect);
        }
    }

    // Damage a unit
    damageUnit(who, unit, amount) {
        unit.currentHealth -= amount;
        if (unit.currentHealth <= 0) {
            // Unit dies
            const board = who === 'player' ? this.player.board : this.opponent.board;
            const idx = board.indexOf(unit);
            if (idx > -1) {
                board.splice(idx, 1);
            }
            const graveyard = who === 'player' ? this.player.graveyard : this.opponent.graveyard;
            graveyard.push(unit);
            
            // Check for trap triggers
            this.checkTrapTriggers('unitDeath', who, unit);
        }
    }

    // Damage a player
    damagePlayer(who, amount) {
        const target = who === 'player' ? this.player : this.opponent;
        target.health -= amount;
        
        if (target.health <= 0) {
            this.endGame(who === 'player' ? 'opponent' : 'player');
        }
    }

    // Attack with a unit
    attack(attackerBoardIndex, targetType, targetIndex = null) {
        if (!this.isPlayerTurn) return false;

        const attacker = this.player.board[attackerBoardIndex];
        if (!attacker || !attacker.canAttack || attacker.currentAttack <= 0) {
            return false;
        }

        // Mark as attacked
        attacker.canAttack = false;

        if (targetType === 'face') {
            // Attack opponent directly
            this.damagePlayer('opponent', attacker.currentAttack);
        } else if (targetType === 'unit' && targetIndex !== null) {
            // Attack enemy unit
            const defender = this.opponent.board[targetIndex];
            if (defender) {
                // Defender deals damage back
                defender.currentHealth -= attacker.currentAttack;
                attacker.currentHealth -= defender.currentAttack;

                // Check deaths
                if (defender.currentHealth <= 0) {
                    this.opponent.board.splice(targetIndex, 1);
                    this.opponent.graveyard.push(defender);
                }
                if (attacker.currentHealth <= 0) {
                    this.player.board.splice(attackerBoardIndex, 1);
                    this.player.graveyard.push(attacker);
                }
            }
        }

        return true;
    }

    // End turn
    endTurn() {
        if (!this.isPlayerTurn) return;

        this.isPlayerTurn = false;
        this.selectedCard = null;
        this.attackingUnit = null;

        // Start opponent turn
        this.startOpponentTurn();
    }

    // Start opponent turn
    startOpponentTurn() {
        // Increase mana
        if (this.opponent.maxMana < 10) {
            this.opponent.maxMana++;
        }
        this.opponent.currentMana = this.opponent.maxMana;

        // Draw card
        this.drawCard('opponent');

        // Reset units - they can now attack
        this.opponent.board.forEach(unit => {
            unit.canAttack = true;
            unit.justPlayed = false;
        });

        // AI makes moves
        setTimeout(() => aiOpponent.makeMoves(this), 1000);
    }

    // Start player turn (called after AI finishes)
    startPlayerTurn() {
        this.turn++;
        this.isPlayerTurn = true;

        // Increase mana
        if (this.player.maxMana < 10) {
            this.player.maxMana++;
        }
        this.player.currentMana = this.player.maxMana;

        // Draw card
        this.drawCard('player');

        // Reset units - they can now attack
        this.player.board.forEach(unit => {
            unit.canAttack = true;
            unit.justPlayed = false;
        });

        // Check for trap triggers
        this.checkTrapTriggers('turnStart', 'player');
    }

    // Trigger unit ability
    triggerAbility(who, unit, targetData) {
        console.log(`Triggering ability: ${unit.ability}`);
        // Simplified ability handling
    }

    // Check trap triggers
    checkTrapTriggers(event, who, data) {
        const actor = who === 'player' ? this.player : this.opponent;
        actor.traps.forEach(trap => {
            if (!trap.triggered) {
                // Simple trap logic - would need more sophisticated matching
                trap.triggered = true;
            }
        });
    }

    // End game
    endGame(winner) {
        this.gameOver = true;
        this.winner = winner;
    }

    // Get valid attack targets for a unit
    getValidAttackTargets(unitBoardIndex) {
        const targets = [];
        
        // Can always attack face if no taunts
        const hasTaunt = this.opponent.board.some(u => u.ability && u.ability.includes('Taunt'));
        
        if (!hasTaunt) {
            targets.push({ type: 'face', valid: true });
        }

        // Can attack enemy units
        this.opponent.board.forEach((unit, idx) => {
            if (hasTaunt && !unit.ability?.includes('Taunt')) {
                return; // Can't attack non-taunt if taunt exists
            }
            targets.push({ type: 'unit', boardIndex: idx, valid: true });
        });

        return targets;
    }
}

// Global game state instance
const gameState = new GameState();
