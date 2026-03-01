document.addEventListener('DOMContentLoaded', () => {
    const photoUpload = document.getElementById('photo-upload');
    const startGameBtn = document.getElementById('start-game');
    const gameBoard = document.getElementById('game-board');

    let cards = [];
    let hasFlippedCard = false;
    let lockBoard = false;
    let firstCard, secondCard;
    let images = [];

    photoUpload.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        if (files.length >= 4) {
            images = files.slice(0, 8).map(file => URL.createObjectURL(file));
            alert('Photos uploaded! Click "Start Game" to begin.');
        } else {
            alert('Please upload at least 4 photos.');
        }
    });

    startGameBtn.addEventListener('click', () => {
        if (images.length >= 4) {
            startGame();
        } else {
            alert('Please upload at least 4 photos first.');
        }
    });

    function startGame() {
        gameBoard.innerHTML = '';
        cards = [];
        
        // Duplicate images to create pairs
        const gameImages = [...images, ...images];
        
        // Shuffle the images
        gameImages.sort(() => 0.5 - Math.random());
        
        // Create cards
        gameImages.forEach((img, index) => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.index = index;
            
            const cardImg = document.createElement('img');
            cardImg.src = img;
            card.appendChild(cardImg);
            
            card.addEventListener('click', flipCard);
            gameBoard.appendChild(card);
            cards.push(card);
        });
    }

    function flipCard() {
        if (lockBoard) return;
        if (this === firstCard) return;

        this.classList.add('flipped');

        if (!hasFlippedCard) {
            hasFlippedCard = true;
            firstCard = this;
            return;
        }

        secondCard = this;
        checkForMatch();
    }

    function checkForMatch() {
        const isMatch = firstCard.querySelector('img').src === secondCard.querySelector('img').src;

        isMatch ? disableCards() : unflipCards();
    }

    function disableCards() {
        firstCard.removeEventListener('click', flipCard);
        secondCard.removeEventListener('click', flipCard);

        resetBoard();
    }

    function unflipCards() {
        lockBoard = true;

        setTimeout(() => {
            firstCard.classList.remove('flipped');
            secondCard.classList.remove('flipped');

            resetBoard();
        }, 1500);
    }

    function resetBoard() {
        [hasFlippedCard, lockBoard] = [false, false];
        [firstCard, secondCard] = [null, null];
    }
});