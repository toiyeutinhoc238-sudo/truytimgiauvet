document.addEventListener('DOMContentLoaded', () => {
    // Data definition
    const images = [
        { id: '1.1', src: '1.1.jpeg' },
        { id: '1.2', src: '1.2.jpeg' },
        { id: '1.3', src: '1.3.jpeg' },
        { id: '1.4', src: '1.4.jpeg' },
        { id: '1.5', src: '1.5.jpeg' },
        { id: '1.6', src: '1.6.jpeg' },
        { id: '1.7', src: '1.7.jpeg' },
        { id: '1.8', src: '1.8.jpeg' }
    ];

    const answers = {
        round1: ['1.1', '1.2', '1.3', '1.5', '1.8'], // Giác quan
        round2: ['1.2', '1.4', '1.6', '1.7'] // Thiết bị số
    };

    // State
    let score = 0;
    let round1CorrectCount = 0;
    let round2CorrectCount = 0;

    // DOM Elements
    const scoreEl = document.getElementById('score');
    const finalScoreEl = document.getElementById('final-score');
    
    const round1Container = document.getElementById('round-1');
    const round2Container = document.getElementById('round-2');
    const resultScreen = document.getElementById('result-screen');
    
    const itemsPool1 = document.getElementById('items-pool-1');
    const itemsPool2 = document.getElementById('items-pool-2');
    
    const dropZone1 = document.getElementById('drop-zone-1');
    const dropZone2 = document.getElementById('drop-zone-2');
    const dropZoneContainer1 = dropZone1.parentElement;
    const dropZoneContainer2 = dropZone2.parentElement;
    
    const nextBtn1 = document.getElementById('next-btn-1');
    const nextBtn2 = document.getElementById('next-btn-2');
    const restartBtn = document.getElementById('restart-btn');
    const homeBtn = document.getElementById('home-btn');

    // New Screen Elements
    const mainMenu = document.getElementById('main-menu');
    const instructionsScreen = document.getElementById('instructions-screen');
    const gameScreen = document.getElementById('game-screen');
    const exitScreen = document.getElementById('exit-screen');

    const btnStart = document.getElementById('btn-start');
    const btnInstructions = document.getElementById('btn-instructions');
    const btnExit = document.getElementById('btn-exit');
    const btnBackMenu = document.getElementById('btn-back-menu');
    const btnBackFromExit = document.getElementById('btn-back-from-exit');

    function showScreen(screenElement) {
        // Hide all screens
        mainMenu.classList.add('hidden');
        instructionsScreen.classList.add('hidden');
        gameScreen.classList.add('hidden');
        exitScreen.classList.add('hidden');

        // Show target
        screenElement.classList.remove('hidden');
    }

    // Main Menu Navigation
    btnStart.addEventListener('click', () => {
        showScreen(gameScreen);
        initGame();
    });

    btnInstructions.addEventListener('click', () => {
        showScreen(instructionsScreen);
    });

    btnExit.addEventListener('click', () => {
        showScreen(exitScreen);
        // Also try to close if permitted
        try { window.close(); } catch(e) {}
    });

    // Back to Menu
    const goHome = () => showScreen(mainMenu);
    
    btnBackMenu.addEventListener('click', goHome);
    btnBackFromExit.addEventListener('click', goHome);
    homeBtn.addEventListener('click', goHome);

    // Initialize Game
    function initGame() {
        score = 0;
        round1CorrectCount = 0;
        round2CorrectCount = 0;
        updateScore();
        
        // Reset DOM
        itemsPool1.innerHTML = '';
        itemsPool2.innerHTML = '';
        dropZone1.innerHTML = '';
        dropZone2.innerHTML = '';
        
        nextBtn1.classList.add('hidden');
        nextBtn2.classList.add('hidden');
        
        round1Container.classList.remove('hidden');
        round2Container.classList.add('hidden');
        resultScreen.classList.add('hidden');

        // Populate pools maintaining order
        images.forEach(img => {
            itemsPool1.appendChild(createDragItem(img, 1));
        });

        images.forEach(img => {
            itemsPool2.appendChild(createDragItem(img, 2));
        });
    }

    function createDragItem(imgConfig, round) {
        const container = document.createElement('div');
        container.classList.add('item-container');
        
        const div = document.createElement('div');
        div.classList.add('drag-item');
        div.setAttribute('draggable', 'true');
        div.setAttribute('data-id', imgConfig.id);
        div.setAttribute('data-round', round);
        
        // Note: For elements inside same document, dragging need a unique id to select later
        const uniqueId = `drag-item-${round}-${imgConfig.id.replace('.','-')}`;
        div.id = uniqueId;
        
        const img = document.createElement('img');
        img.src = imgConfig.src;
        img.alt = `Hình ${imgConfig.id}`;
        
        div.appendChild(img);
        
        const label = document.createElement('div');
        label.classList.add('item-label');
        label.textContent = `Hình ${imgConfig.id}`;
        
        // Add event listeners for dragging
        div.addEventListener('dragstart', handleDragStart);
        div.addEventListener('dragend', handleDragEnd);
        
        container.appendChild(div);
        container.appendChild(label);
        
        return container;
    }

    // Drag and Drop Logic
    function handleDragStart(e) {
        if(this.classList.contains('correct')) return;
        
        this.classList.add('dragging');
        e.dataTransfer.setData('text/plain', this.id);
        e.dataTransfer.effectAllowed = "move";
    }

    function handleDragEnd(e) {
        this.classList.remove('dragging');
    }



    function handleDrop(e) {
        e.preventDefault();
        const container = e.currentTarget;
        container.classList.remove('drag-over');
        
        const dragId = e.dataTransfer.getData('text/plain');
        const draggedItem = document.getElementById(dragId);
        
        if(!draggedItem) return;

        const id = draggedItem.getAttribute('data-id');
        const sourceRound = parseInt(draggedItem.getAttribute('data-round'));
        
        // Ensure dropping in correct round container
        const currentRound = container.querySelector('#drop-zone-1') ? 1 : 2;
        if(sourceRound !== currentRound) return;

        checkAnswer(id, currentRound, draggedItem);
    }

    // Update listeners logic without cloning
    [dropZoneContainer1, dropZoneContainer2].forEach(container => {
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            container.classList.add('drag-over');
        });

        container.addEventListener('dragleave', () => {
            container.classList.remove('drag-over');
        });

        container.addEventListener('drop', handleDrop);
    });

    function checkAnswer(id, round, element) {
        const correctAnswers = round === 1 ? answers.round1 : answers.round2;
        const isCorrect = correctAnswers.includes(id);

        if (isCorrect) {
            // Correct logic
            element.classList.remove('incorrect');
            element.classList.add('correct');
            element.setAttribute('draggable', 'false');
            
            // Move item-container, not just drag-item
            const itemContainer = element.parentElement;
            
            // Move to drop zone
            if (round === 1) {
                dropZone1.appendChild(itemContainer);
                round1CorrectCount++;
                score++;
                if (round1CorrectCount === answers.round1.length) {
                    nextBtn1.classList.remove('hidden');
                    celebrateMini();
                }
            } else {
                dropZone2.appendChild(itemContainer);
                round2CorrectCount++;
                score++;
                if (round2CorrectCount === answers.round2.length) {
                    nextBtn2.classList.remove('hidden');
                    celebrateMini();
                }
            }
            updateScore();
        } else {
            // Incorrect logic
            element.classList.add('incorrect');
            setTimeout(() => {
                element.classList.remove('incorrect');
            }, 500);
        }
    }

    function updateScore() {
        scoreEl.textContent = `${score}/9`;
        // Pulse animation on score
        scoreEl.style.transform = 'scale(1.3)';
        setTimeout(() => {
            scoreEl.style.transform = 'scale(1)';
        }, 200);
    }

    // Navigation
    nextBtn1.addEventListener('click', () => {
        round1Container.classList.add('hidden');
        round2Container.classList.remove('hidden');
    });

    nextBtn2.addEventListener('click', () => {
        round2Container.classList.add('hidden');
        resultScreen.classList.remove('hidden');
        finalScoreEl.textContent = score;
        if(score === 9) {
            celebrateGrand();
        }
    });

    restartBtn.addEventListener('click', initGame);

    // Confetti effects
    function celebrateMini() {
        confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.8 },
            colors: ['#58a6ff', '#bc8cff', '#3fb950']
        });
    }

    function celebrateGrand() {
        var duration = 3 * 1000;
        var animationEnd = Date.now() + duration;
        var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        var interval = setInterval(function() {
            var timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            var particleCount = 50 * (timeLeft / duration);
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
        }, 250);
    }

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    // Default start screen
    showScreen(mainMenu);
});
