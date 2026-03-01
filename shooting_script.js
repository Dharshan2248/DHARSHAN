document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const livesElement = document.getElementById('lives');
    const startButton = document.getElementById('start-game');

    // Game state
    let gameRunning = false;
    let score = 0;
    let lives = 3;
    let player = {
        x: canvas.width / 2 - 25,
        y: canvas.height - 60,
        width: 50,
        height: 50,
        speed: 5,
        color: '#3498db'
    };

    let bullets = [];
    let enemies = [];
    let enemySpawnRate = 120; // frames
    let enemySpawnCounter = 0;

    // Event listeners
    document.addEventListener('keydown', handleKeyDown);
    startButton.addEventListener('click', startGame);

    // Game objects
    class Bullet {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.width = 5;
            this.height = 15;
            this.speed = 8;
            this.color = '#f1c40f';
        }

        update() {
            this.y -= this.speed;
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }

    class Enemy {
        constructor() {
            this.x = Math.random() * (canvas.width - 40);
            this.y = -40;
            this.width = 40;
            this.height = 40;
            this.speed = Math.random() * 2 + 1;
            this.color = '#e74c3c';
        }

        update() {
            this.y += this.speed;
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }

    // Game functions
    function handleKeyDown(e) {
        if (!gameRunning) return;

        switch(e.key) {
            case 'ArrowLeft':
                if (player.x > 0) player.x -= player.speed;
                break;
            case 'ArrowRight':
                if (player.x < canvas.width - player.width) player.x += player.speed;
                break;
            case 'ArrowUp':
                if (player.y > 0) player.y -= player.speed;
                break;
            case 'ArrowDown':
                if (player.y < canvas.height - player.height) player.y += player.speed;
                break;
            case ' ':
                shoot();
                break;
        }
    }

    function shoot() {
        bullets.push(new Bullet(player.x + player.width / 2 - 2.5, player.y));
    }

    function spawnEnemy() {
        if (enemySpawnCounter <= 0) {
            enemies.push(new Enemy());
            enemySpawnCounter = enemySpawnRate;
            
            // Increase difficulty over time
            if (enemySpawnRate > 30) {
                enemySpawnRate -= 0.5;
            }
        } else {
            enemySpawnCounter--;
        }
    }

    function checkCollisions() {
        // Bullet-enemy collisions
        bullets.forEach((bullet, bIndex) => {
            enemies.forEach((enemy, eIndex) => {
                if (bullet.x < enemy.x + enemy.width &&
                    bullet.x + bullet.width > enemy.x &&
                    bullet.y < enemy.y + enemy.height &&
                    bullet.y + bullet.height > enemy.y) {
                    
                    bullets.splice(bIndex, 1);
                    enemies.splice(eIndex, 1);
                    score += 10;
                    scoreElement.textContent = score;
                }
            });
        });

        // Player-enemy collisions
        enemies.forEach((enemy, eIndex) => {
            if (player.x < enemy.x + enemy.width &&
                player.x + player.width > enemy.x &&
                player.y < enemy.y + enemy.height &&
                player.y + player.height > enemy.y) {
                
                enemies.splice(eIndex, 1);
                lives--;
                livesElement.textContent = lives;
                
                if (lives <= 0) {
                    gameOver();
                }
            }
        });
    }

    function gameOver() {
        gameRunning = false;
        const gameOverElement = document.createElement('div');
        gameOverElement.id = 'game-over';
        gameOverElement.innerHTML = `
            <h2>Game Over!</h2>
            <p>Your score: ${score}</p>
            <button id="restart-game">Play Again</button>
        `;
        document.body.appendChild(gameOverElement);
        
        document.getElementById('restart-game').addEventListener('click', () => {
            document.body.removeChild(gameOverElement);
            resetGame();
        });
    }

    function resetGame() {
        score = 0;
        lives = 3;
        scoreElement.textContent = score;
        livesElement.textContent = lives;
        player.x = canvas.width / 2 - 25;
        player.y = canvas.height - 60;
        bullets = [];
        enemies = [];
        enemySpawnRate = 120;
        enemySpawnCounter = 0;
    }

    function startGame() {
        if (gameRunning) return;
        
        resetGame();
        gameRunning = true;
        startButton.disabled = true;
        gameLoop();
    }

    function gameLoop() {
        if (!gameRunning) return;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Update game objects
        spawnEnemy();
        
        bullets.forEach(bullet => bullet.update());
        enemies.forEach(enemy => enemy.update());
        
        checkCollisions();

        // Remove off-screen bullets
        bullets = bullets.filter(bullet => bullet.y > 0);
        
        // Remove off-screen enemies
        enemies = enemies.filter(enemy => enemy.y < canvas.height);

        // Draw game objects
        ctx.fillStyle = player.color;
        ctx.fillRect(player.x, player.y, player.width, player.height);
        
        bullets.forEach(bullet => bullet.draw());
        enemies.forEach(enemy => enemy.draw());

        // Continue game loop
        requestAnimationFrame(gameLoop);
    }
});