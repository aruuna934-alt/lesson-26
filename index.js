const DATA = {
    animals: ["АРСТАН", "АЮУ", "БӨРҮ", "ТУУЛУ", "МАЙМЫЛ", "ИЛБИРС"],
    cities: ["БИШКЕК", "ОШ", "НАРЫН", "ТАЛАС", "БАТКЕН", "ЖАЛАЛАБАД"],
    items: ["КИТЕП", "КАРАМ", "ПАРТА", "СУМКА", "КҮЗГҮ", "ТАРАК"]
};

const GRID_SIZE = 8;
let selectedLetters = [];
let currentCategory = "";
let wordsToFind = [];
let foundWords = [];
let isSelecting = false;

function startGame(category) {
    currentCategory = category;
    wordsToFind = [...DATA[category]];
    foundWords = [];
    
    document.getElementById("main-menu").classList.add("hidden");
    document.getElementById("game-screen").classList.remove("hidden");
    document.getElementById("category-title").textContent = 
        category === 'animals' ? "🐾 Жаныбарлар" : category === 'cities' ? "🏙️ Шаарлар" : "🎒 Буюмдар";

    // Баштапкы текстти калыбына келтирүү
    document.getElementById("hint-display").textContent = "Ишарат алуу үчүн лампочканы бас!";
    generateGrid();
}

function showMenu() {
    document.getElementById("main-menu").classList.remove("hidden");
    document.getElementById("game-screen").classList.add("hidden");
    document.getElementById("win-modal").classList.add("hidden");
}

// ЛАМПОЧКА ФУНКЦИЯСЫ (Басканда гана бир сөз көрсөтөт)
function showHint() {
    // Табыла элек сөздөрдү гана аныктоо
    let remainingWords = wordsToFind.filter(word => !foundWords.includes(word));
    
    if (remainingWords.length > 0) {
        // Табыла элек сөздөрдүн ичинен кокусунан бирөөнү тандап көрсөтүү
        let randomWord = remainingWords[Math.floor(Math.random() * remainingWords.length)];
        document.getElementById("hint-display").textContent = `Ишарат: "${randomWord}" сөзүн издеңиз!`;
    }
}

function generateGrid() {
    const container = document.getElementById("grid-container");
    container.innerHTML = "";
    
    let grid = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(''));

    wordsToFind.forEach(word => {
        let placed = false;
        let attempts = 0;
        while (!placed && attempts < 100) {
            attempts++;
            let direction = Math.random() > 0.5 ? 'H' : 'V';
            let row = Math.floor(Math.random() * GRID_SIZE);
            let col = Math.floor(Math.random() * GRID_SIZE);

            if (direction === 'H' && col + word.length <= GRID_SIZE) {
                let canPlace = true;
                for(let i=0; i<word.length; i++) {
                    if(grid[row][col+i] !== '' && grid[row][col+i] !== word[i]) canPlace = false;
                }
                if (canPlace) {
                    for(let i=0; i<word.length; i++) grid[row][col+i] = word[i];
                    placed = true;
                }
            } else if (direction === 'V' && row + word.length <= GRID_SIZE) {
                let canPlace = true;
                for(let i=0; i<word.length; i++) {
                    if(grid[row+i][col] !== '' && grid[row+i][col] !== word[i]) canPlace = false;
                }
                if (canPlace) {
                    for(let i=0; i<word.length; i++) grid[row+i][col] = word[i];
                    placed = true;
                }
            }
        }
    });

    const alphabet = "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЫЭЮЯӨҮ";
    for(let r=0; r<GRID_SIZE; r++) {
        for(let c=0; c<GRID_SIZE; c++) {
            if(grid[r][c] === '') {
                grid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
            }
            
            let tile = document.createElement("div");
            tile.className = "tile";
            tile.textContent = grid[r][c];
            tile.dataset.row = r;
            tile.dataset.col = c;

            tile.addEventListener("mousedown", () => startSelection(tile));
            tile.addEventListener("mouseenter", () => enterSelection(tile));
            
            container.appendChild(tile);
        }
    }

    // Touch Events (Телефондор үчүн)
    container.addEventListener("touchstart", (e) => {
        isSelecting = true;
        let touch = e.touches[0];
        let elem = document.elementFromPoint(touch.clientX, touch.clientY);
        if (elem && elem.classList.contains("tile")) {
            startSelection(elem);
        }
    });

    container.addEventListener("touchmove", (e) => {
        if (!isSelecting) return;
        let touch = e.touches[0];
        let elem = document.elementFromPoint(touch.clientX, touch.clientY);
        if (elem && elem.classList.contains("tile")) {
            enterSelection(elem);
        }
    });

    window.addEventListener("mouseup", endSelection);
    window.addEventListener("touchend", endSelection);
}

function startSelection(tile) {
    isSelecting = true;
    selectedLetters = [tile];
    tile.classList.add("selected");
}

function enterSelection(tile) {
    if (!isSelecting) return;
    if (!selectedLetters.includes(tile)) {
        selectedLetters.push(tile);
        tile.classList.add("selected");
    }
}

function endSelection() {
    if (!isSelecting) return;
    isSelecting = false;

    let formedWord = selectedLetters.map(t => t.textContent).join('');
    let reversedWord = formedWord.split('').reverse().join('');

    let match = wordsToFind.find(w => w === formedWord || w === reversedWord);

    if (match && !foundWords.includes(match)) {
        foundWords.push(match);
        
        // Сөз табылгандан кийин кыйытма текстин жаңыртуу
        document.getElementById("hint-display").textContent = `Керемет! "${match}" сөзүн таптыңыз!`;
        
        selectedLetters.forEach(t => {
            t.classList.remove("selected");
            t.classList.add("found-tile");
        });
    } else {
        selectedLetters.forEach(t => t.classList.remove("selected"));
    }
    
    selectedLetters = [];

    if (foundWords.length === wordsToFind.length) {
        setTimeout(() => {
            document.getElementById("win-modal").classList.remove("hidden");
        }, 500);
    }
}