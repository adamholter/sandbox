// Renderer - Handles all visual rendering of the game

class GameRenderer {
    constructor() {
        this.tooltip = document.getElementById('game-tooltip');
    }

    // Render the entire game state
    render(gameState) {
        this.renderPlayerInfo(gameState);
        this.renderHand(gameState.player, 'player');
        this.renderBoard(gameState.player, 'player');
        this.renderHand(gameState.opponent, 'opponent');
        this.renderBoard(gameState.opponent, 'opponent');
        this.renderTurnIndicator(gameState);
    }

    // Render player info (health, mana, deck count)
    renderPlayerInfo(gameState) {
        // Player
        document.getElementById('player-health').textContent = gameState.player.health;
        document.getElementById('player-mana').textContent = `${gameState.player.currentMana}/${gameState.player.maxMana}`;
        document.getElementById('player-deck-count').textContent = gameState.player.deck.length;

        // Opponent
        document.getElementById('opponent-health').textContent = gameState.opponent.health;
        document.getElementById('opponent-mana').textContent = `${gameState.opponent.currentMana}/${gameState.opponent.maxMana}`;
        document.getElementById('opponent-deck-count').textContent = gameState.opponent.deck.length;
    }

    // Render a player's hand
    renderHand(player, who) {
        const container = document.getElementById(`${who}-hand`);
        container.innerHTML = '';

        player.hand.forEach((card, index) => {
            const cardEl = this.createCardElement(card, who, index);
            if (who === 'player') {
                cardEl.addEventListener('click', () => this.onCardClick(card, index, who));
                cardEl.addEventListener('mouseenter', (e) => this.showTooltip(e, card));
                cardEl.addEventListener('mouseleave', () => this.hideTooltip());
            }
            container.appendChild(cardEl);
        });
    }

    // Render a player's board
    renderBoard(player, who) {
        const container = document.getElementById(`${who}-board`);
        container.innerHTML = '';

        player.board.forEach((unit, index) => {
            const cardEl = this.createCardElement(unit, who, index, true);
            
            if (who === 'player') {
                // Player units can attack
                if (unit.canAttack && unit.currentAttack > 0) {
                    cardEl.classList.add('can-attack');
                }
                cardEl.addEventListener('click', () => this.onUnitClick(index, who));
            } else {
                // Enemy units can be attacked
                cardEl.addEventListener('click', () => this.onEnemyUnitClick(index));
            }
            
            cardEl.addEventListener('mouseenter', (e) => this.showTooltip(e, unit));
            cardEl.addEventListener('mouseleave', () => this.hideTooltip());
            container.appendChild(cardEl);
        });
    }

    // Create a card DOM element
    createCardElement(card, who, index, isOnBoard = false) {
        const cardEl = document.createElement('div');
        cardEl.className = `card ${card.type || 'unit'}`;
        
        if (card.openSource) {
            cardEl.classList.add('open-source');
        }
        
        if (isOnBoard && !card.canAttack) {
            cardEl.classList.add('exhausted');
        }

        // Get archetype color
        const archetypeColor = ARCHETYPE_COLORS[card.archetype] || ARCHETYPE_COLORS.Universal;

        // Card content
        let statsHTML = '';
        if (card.type === 'unit' || card.attack !== undefined) {
            statsHTML = `
                <div class="card-stats">
                    <span class="stat attack">⚔️ ${card.currentAttack || card.attack}</span>
                    <span class="stat intelligence">🧠 ${card.intelligence || '-'}</span>
                    <span class="stat health">❤️ ${card.currentHealth || card.health}</span>
                </div>
            `;
        }

        cardEl.innerHTML = `
            <div class="card-cost">${card.manaCost}</div>
            <span class="card-type-icon">${card.icon || '❓'}</span>
            <div class="card-art">${card.icon || '?'}</div>
            <div class="card-name">${card.name}</div>
            <span class="archetype-badge" style="background: ${archetypeColor}">${card.archetype}</span>
            ${statsHTML}
        `;

        return cardEl;
    }

    // Render turn indicator
    renderTurnIndicator(gameState) {
        const turnText = document.getElementById('turn-text');
        const endTurnBtn = document.getElementById('end-turn-btn');
        
        if (gameState.isPlayerTurn) {
            turnText.textContent = "Your Turn";
            endTurnBtn.classList.remove('disabled');
            endTurnBtn.disabled = false;
        } else {
            turnText.textContent = "Opponent's Turn";
            endTurnBtn.classList.add('disabled');
            endTurnBtn.disabled = true;
        }
    }

    // Handle card click in hand
    onCardClick(card, index, who) {
        if (!gameState.isPlayerTurn || who !== 'player') return;

        audioSystem.playSFX('click');

        // Check if we can afford the card
        if (card.manaCost > gameState.player.currentMana) {
            return;
        }

        // Select the card
        gameState.selectedCard = { card, index };

        // If it's a spell or trap, play it immediately
        if (card.type === 'spell' || card.type === 'trap') {
            gameState.playCard('player', index, null);
            audioSystem.playSFX(card.type === 'spell' ? 'spell' : 'cardPlay');
            tutorialSystem.checkAction('playSpell', { card });
            this.render(gameState);
        } else {
            // Unit - wait for target selection (or auto-play to board)
            gameState.playCard('player', index, null);
            audioSystem.playSFX('cardPlay');
            tutorialSystem.checkAction('playCard', { card });
            this.render(gameState);
        }
    }

    // Handle unit click on player's board
    onUnitClick(index, who) {
        if (!gameState.isPlayerTurn) return;

        const unit = gameState.player.board[index];
        if (!unit || !unit.canAttack) return;

        audioSystem.playSFX('click');
        gameState.attackingUnit = index;

        // Highlight valid targets
        tutorialSystem.checkAction('selectUnit', { unit });
    }

    // Handle enemy unit click (attack target)
    onEnemyUnitClick(index) {
        if (!gameState.isPlayerTurn || gameState.attackingUnit === null) return;

        const attackerIdx = gameState.attackingUnit;
        const success = gameState.attack(attackerIdx, 'unit', index);
        
        if (success) {
            audioSystem.playSFX('cardAttack');
            audioSystem.playSFX('damage');
            tutorialSystem.checkAction('attack', { target: 'unit' });
            this.render(gameState);
        }
        
        gameState.attackingUnit = null;
    }

    // Handle attack on opponent face
    onOpponentFaceClick() {
        if (!gameState.isPlayerTurn || gameState.attackingUnit === null) return;

        const attackerIdx = gameState.attackingUnit;
        const success = gameState.attack(attackerIdx, 'face');
        
        if (success) {
            audioSystem.playSFX('cardAttack');
            tutorialSystem.checkAction('attack', { target: 'face' });
            this.render(gameState);
        }
        
        gameState.attackingUnit = null;
    }

    // Show tooltip with card details
    showTooltip(event, card) {
        const tooltip = document.getElementById('game-tooltip');
        
        let content = `<h4>${card.name}</h4>`;
        content += `<p><strong>Type:</strong> ${card.type || 'Unit'}</p>`;
        content += `<p><strong>Archetype:</strong> ${card.archetype}</p>`;
        content += `<p><strong>Mana Cost:</strong> ${card.manaCost}</p>`;
        
        if (card.description) {
            content += `<p><strong>Description:</strong> ${card.description}</p>`;
        }
        
        if (card.ability) {
            content += `<p><strong>Ability:</strong> ${card.ability}</p>`;
        }
        
        if (card.strengths) {
            content += `<p><strong>Strengths:</strong> ${card.strengths}</p>`;
        }
        
        if (card.weaknesses) {
            content += `<p><strong>Weaknesses:</strong> ${card.weaknesses}</p>`;
        }

        tooltip.innerHTML = content;
        tooltip.style.left = `${event.clientX + 15}px`;
        tooltip.style.top = `${event.clientY + 15}px`;
        tooltip.classList.add('visible');
    }

    // Hide tooltip
    hideTooltip() {
        document.getElementById('game-tooltip').classList.remove('visible');
    }

    // Show game over screen
    showGameOver(winner) {
        const screen = document.getElementById('gameover-screen');
        const title = document.getElementById('gameover-title');
        const message = document.getElementById('gameover-message');
        
        screen.classList.add(winner === 'player' ? 'victory' : 'defeat');
        title.textContent = winner === 'player' ? 'VICTORY!' : 'DEFEAT';
        message.textContent = winner === 'player' 
            ? 'Congratulations! You defeated the AI opponent!' 
            : 'The AI was too strong this time. Try again!';
        
        if (winner === 'player') {
            audioSystem.playSFX('victory');
        } else {
            audioSystem.playSFX('defeat');
        }
    }
}

// Global renderer instance
const gameRenderer = new GameRenderer();
