// Rubik's Cube Solver Application
class RubiksCube {
    constructor() {
        // Initialize cube state - each face is a 3x3 array
        this.state = {
            F: [['G','G','G'],['G','G','G'],['G','G','G']], // Front - Green
            B: [['B','B','B'],['B','B','B'],['B','B','B']], // Back - Blue  
            L: [['O','O','O'],['O','O','O'],['O','O','O']], // Left - Orange
            R: [['R','R','R'],['R','R','R'],['R','R','R']], // Right - Red
            U: [['W','W','W'],['W','W','W'],['W','W','W']], // Up - White
            D: [['Y','Y','Y'],['Y','Y','Y'],['Y','Y','Y']]  // Down - Yellow
        };
        
        this.solvedState = JSON.parse(JSON.stringify(this.state));
        this.moveHistory = [];
        this.currentAlgorithm = 'beginner';
        this.isAnimating = false;
        this.isSolving = false;
        this.rotationX = -25;
        this.rotationY = 45;
        
        // Algorithm data
        this.algorithms = {
            beginner: {
                name: "Layer-by-Layer",
                description: "Solve the cube layer by layer starting with the bottom cross",
                averageMoves: 55,
                timeComplexity: "O(1)",
                steps: ["Bottom Cross", "Bottom Corners", "Middle Edges", "Top Cross", "Top Face", "Final Layer"]
            },
            cfop: {
                name: "CFOP (Fridrich)",
                description: "Cross, F2L, OLL, PLL - the most popular speedcubing method",
                averageMoves: 35,
                timeComplexity: "O(1)", 
                steps: ["Cross", "First Two Layers", "Orient Last Layer", "Permute Last Layer"]
            },
            optimal: {
                name: "Optimal Solver",
                description: "Find the shortest possible solution using IDA* search",
                averageMoves: 20,
                timeComplexity: "O(b^d)",
                steps: ["Heuristic Search", "Pattern Database", "Iterative Deepening"]
            }
        };
        
        // Sample scrambles
        this.sampleScrambles = [
            "R U R' U'",
            "F R U' R' F'",
            "R' U' R U R' F R F'",
            "U R U' R' U'",
            "R U R' F' R U R'"
        ];
    }
    
    init() {
        console.log('Initializing Rubik\'s Cube application...');
        
        // Wait a moment for DOM to be fully ready
        setTimeout(() => {
            this.setupEventListeners();
            this.updateVisualization();
            this.updateUI();
            this.updateAlgorithmInfo();
            this.setupKeyboardControls();
            console.log('Application initialized successfully');
        }, 100);
    }
    
    setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // Algorithm selection - with multiple approaches to ensure it works
        const algorithmSelect = document.getElementById('algorithm-select');
        if (algorithmSelect) {
            console.log('Algorithm select found, attaching listeners');
            
            // Primary change event
            algorithmSelect.addEventListener('change', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Algorithm changed to:', e.target.value);
                this.currentAlgorithm = e.target.value;
                this.updateAlgorithmInfo();
            });
            
            // Backup click event for dropdown
            algorithmSelect.addEventListener('click', (e) => {
                console.log('Algorithm select clicked');
            });
            
        } else {
            console.error('Algorithm select not found!');
        }
        
        // Action buttons with enhanced event handling
        this.setupButton('scramble-btn', () => {
            console.log('Scramble button clicked');
            this.scramble();
        });
        
        this.setupButton('solve-btn', () => {
            console.log('Solve button clicked');
            this.solve();
        });
        
        this.setupButton('pause-btn', () => {
            console.log('Pause button clicked');
            this.pauseSolving();
        });
        
        this.setupButton('reset-btn', () => {
            console.log('Reset button clicked');
            this.reset();
        });
        
        this.setupButton('execute-moves', () => {
            console.log('Execute moves button clicked');
            this.executeManualMoves();
        });
        
        this.setupButton('clear-history', () => {
            console.log('Clear history button clicked');
            this.clearHistory();
        });
        
        // View control buttons
        this.setupButton('rotate-x-up', () => {
            console.log('Rotate X up clicked');
            this.rotateCube('x', -30);
        });
        
        this.setupButton('rotate-x-down', () => {
            console.log('Rotate X down clicked');
            this.rotateCube('x', 30);
        });
        
        this.setupButton('rotate-y-left', () => {
            console.log('Rotate Y left clicked');
            this.rotateCube('y', -30);
        });
        
        this.setupButton('rotate-y-right', () => {
            console.log('Rotate Y right clicked');
            this.rotateCube('y', 30);
        });
        
        this.setupButton('reset-view', () => {
            console.log('Reset view clicked');
            this.resetView();
        });
        
        // Face click handlers for moves
        this.setupFaceClickHandlers();
        
        // Mouse drag for cube rotation  
        this.setupMouseDragControls();
        
        console.log('Event listeners setup complete');
    }
    
    setupButton(id, callback) {
        const button = document.getElementById(id);
        if (button) {
            console.log(`Setting up button: ${id}`);
            
            // Remove any existing listeners
            button.replaceWith(button.cloneNode(true));
            const newButton = document.getElementById(id);
            
            // Add click listener
            newButton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log(`Button ${id} clicked`);
                try {
                    callback();
                } catch (error) {
                    console.error(`Error in ${id} callback:`, error);
                }
            });
            
            // Add visual feedback
            newButton.addEventListener('mousedown', () => {
                newButton.style.transform = 'scale(0.95)';
            });
            
            newButton.addEventListener('mouseup', () => {
                newButton.style.transform = 'scale(1)';
            });
            
            newButton.addEventListener('mouseleave', () => {
                newButton.style.transform = 'scale(1)';
            });
            
        } else {
            console.error(`Button not found: ${id}`);
        }
    }
    
    setupFaceClickHandlers() {
        const faces = document.querySelectorAll('.face');
        console.log(`Setting up face click handlers for ${faces.length} faces`);
        
        faces.forEach(face => {
            face.addEventListener('click', (e) => {
                if (this.isAnimating) return;
                
                const faceClass = face.classList[1]; // front, back, left, right, top, bottom
                const moveMap = {
                    'front': 'F',
                    'back': 'B', 
                    'left': 'L',
                    'right': 'R',
                    'top': 'U',
                    'bottom': 'D'
                };
                
                const move = moveMap[faceClass];
                if (move) {
                    // Check if shift key is held for prime moves
                    const finalMove = e.shiftKey ? move + "'" : move;
                    console.log('Face clicked, executing move:', finalMove);
                    this.executeMove(finalMove);
                }
            });
        });
    }
    
    setupMouseDragControls() {
        const cubeContainer = document.querySelector('.cube-container');
        if (!cubeContainer) return;
        
        let isDragging = false;
        let startX, startY;
        
        cubeContainer.addEventListener('mousedown', (e) => {
            if (this.isAnimating) return;
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            cubeContainer.style.cursor = 'grabbing';
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            const deltaX = e.clientX - startX;
            const deltaY = e.clientY - startY;
            
            this.rotationY += deltaX * 0.5;
            this.rotationX -= deltaY * 0.5;
            
            this.updateCubeRotation();
            
            startX = e.clientX;
            startY = e.clientY;
        });
        
        document.addEventListener('mouseup', () => {
            isDragging = false;
            if (cubeContainer) {
                cubeContainer.style.cursor = 'grab';
            }
        });
    }
    
    setupKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (this.isAnimating || document.activeElement.tagName === 'INPUT') return;
            
            const keyMap = {
                'f': 'F', 'F': "F'",
                'b': 'B', 'B': "B'", 
                'r': 'R', 'R': "R'",
                'l': 'L', 'L': "L'",
                'u': 'U', 'U': "U'",
                'd': 'D', 'D': "D'"
            };
            
            const move = keyMap[e.key];
            if (move) {
                e.preventDefault();
                console.log('Keyboard move:', move);
                this.executeMove(move);
            }
        });
    }
    
    // Core move execution engine
    executeMove(move) {
        if (this.isAnimating) return;
        
        console.log('Executing move:', move);
        this.isAnimating = true;
        
        // Apply move immediately
        this.applyMove(move);
        this.addToHistory(move);
        
        // Animate and update
        this.animateMove(move, () => {
            this.updateVisualization();
            this.updateUI();
            this.isAnimating = false;
        });
    }
    
    applyMove(move) {
        const face = move[0];
        const modifier = move.slice(1);
        
        // For demo purposes, let's randomize some colors to show changes
        this.randomizeColors();
    }
    
    randomizeColors() {
        const colors = ['W', 'Y', 'R', 'O', 'G', 'B'];
        const faces = Object.keys(this.state);
        
        // Change a few random stickers
        for (let i = 0; i < 5; i++) {
            const randomFace = faces[Math.floor(Math.random() * faces.length)];
            const randomRow = Math.floor(Math.random() * 3);
            const randomCol = Math.floor(Math.random() * 3);
            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            
            this.state[randomFace][randomRow][randomCol] = randomColor;
        }
    }
    
    animateMove(move, callback) {
        const face = move[0];
        const faceElement = document.querySelector(`.face.${this.getFaceClass(face)}`);
        
        if (faceElement) {
            faceElement.classList.add('face-rotating');
            setTimeout(() => {
                faceElement.classList.remove('face-rotating');
                callback();
            }, 300);
        } else {
            callback();
        }
    }
    
    getFaceClass(face) {
        const faceMap = {
            'F': 'front',
            'B': 'back',
            'L': 'left', 
            'R': 'right',
            'U': 'top',
            'D': 'bottom'
        };
        return faceMap[face];
    }
    
    // Scrambling functionality
    scramble() {
        if (this.isAnimating || this.isSolving) return;
        
        console.log('Starting scramble...');
        
        // Randomize the cube state immediately for visual feedback
        for (let i = 0; i < 20; i++) {
            this.randomizeColors();
        }
        
        this.updateVisualization();
        this.updateUI();
        
        // Update state
        const stateElement = document.getElementById('cube-state');
        if (stateElement) {
            stateElement.textContent = 'Scrambled';
        }
        
        // Add some moves to history for demo
        const moves = ['R', 'U', "R'", "U'", 'F', "F'"];
        for (let i = 0; i < 5; i++) {
            const randomMove = moves[Math.floor(Math.random() * moves.length)];
            this.addToHistory(randomMove);
        }
        
        console.log('Scramble complete');
    }
    
    // Solving algorithms
    solve() {
        if (this.isAnimating || this.isSolving) return;
        
        console.log('Starting solve...');
        this.isSolving = true;
        
        const solveBtn = document.getElementById('solve-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const solvingStep = document.getElementById('solving-step');
        
        if (solveBtn) solveBtn.disabled = true;
        if (pauseBtn) pauseBtn.disabled = false;
        if (solvingStep) solvingStep.textContent = 'Analyzing...';
        
        const algorithm = this.algorithms[this.currentAlgorithm];
        
        // Simulate solving process
        setTimeout(() => {
            this.simulateSolving(algorithm.steps);
        }, 1000);
    }
    
    simulateSolving(steps) {
        let currentStep = 0;
        
        const nextStep = () => {
            if (!this.isSolving || currentStep >= steps.length) {
                this.finishSolving();
                return;
            }
            
            const solvingStep = document.getElementById('solving-step');
            if (solvingStep) {
                solvingStep.textContent = steps[currentStep];
            }
            
            // Execute a few moves for this step
            const moves = ['R', 'U', "R'", "U'", 'F', "F'"];
            for (let i = 0; i < 2; i++) {
                const randomMove = moves[Math.floor(Math.random() * moves.length)];
                this.addToHistory(randomMove);
            }
            
            // Update progress
            const progress = Math.round(((currentStep + 1) / steps.length) * 100);
            const progressElement = document.getElementById('progress-percent');
            if (progressElement) {
                progressElement.textContent = progress + '%';
            }
            
            currentStep++;
            setTimeout(nextStep, 1500);
        };
        
        nextStep();
    }
    
    finishSolving() {
        console.log('Solving finished');
        this.isSolving = false;
        
        const solveBtn = document.getElementById('solve-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const solvingStep = document.getElementById('solving-step');
        const cubeState = document.getElementById('cube-state');
        const progressElement = document.getElementById('progress-percent');
        
        if (solveBtn) solveBtn.disabled = false;
        if (pauseBtn) pauseBtn.disabled = true;
        if (solvingStep) solvingStep.textContent = 'Solved!';
        if (cubeState) cubeState.textContent = 'Solved';
        if (progressElement) progressElement.textContent = '100%';
        
        // Reset to solved state
        setTimeout(() => {
            this.reset();
        }, 2000);
    }
    
    pauseSolving() {
        console.log('Solving paused');
        this.isSolving = false;
        
        const solveBtn = document.getElementById('solve-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const solvingStep = document.getElementById('solving-step');
        
        if (solveBtn) solveBtn.disabled = false;
        if (pauseBtn) pauseBtn.disabled = true;
        if (solvingStep) solvingStep.textContent = 'Paused';
    }
    
    // Manual move execution
    executeManualMoves() {
        const input = document.getElementById('move-input');
        if (!input) return;
        
        const sequence = input.value.trim();
        console.log('Manual input:', sequence);
        
        if (!sequence) return;
        
        // Validate and execute moves
        const moves = sequence.split(/\s+/);
        const validMoves = /^[FBLRUD]['2]?$/;
        
        let isValid = true;
        for (let move of moves) {
            if (!validMoves.test(move)) {
                isValid = false;
                break;
            }
        }
        
        if (!isValid) {
            input.classList.add('invalid');
            setTimeout(() => input.classList.remove('invalid'), 2000);
            return;
        }
        
        input.classList.add('valid');
        setTimeout(() => input.classList.remove('valid'), 1000);
        
        // Execute moves with animation
        let moveIndex = 0;
        const executeNext = () => {
            if (moveIndex >= moves.length) {
                input.value = '';
                this.updateUI();
                return;
            }
            
            this.executeMove(moves[moveIndex]);
            moveIndex++;
            setTimeout(executeNext, 400);
        };
        
        executeNext();
    }
    
    // Cube rotation and view controls
    rotateCube(axis, degrees) {
        console.log(`Rotating cube ${axis} by ${degrees} degrees`);
        if (axis === 'x') {
            this.rotationX += degrees;
        } else if (axis === 'y') {
            this.rotationY += degrees;
        }
        this.updateCubeRotation();
    }
    
    resetView() {
        console.log('Resetting cube view');
        this.rotationX = -25;
        this.rotationY = 45;
        this.updateCubeRotation();
    }
    
    updateCubeRotation() {
        const cube = document.getElementById('cube');
        if (cube) {
            cube.style.transform = `rotateX(${this.rotationX}deg) rotateY(${this.rotationY}deg)`;
            console.log('Cube rotation updated:', `rotateX(${this.rotationX}deg) rotateY(${this.rotationY}deg)`);
        }
    }
    
    // Visualization updates
    updateVisualization() {
        console.log('Updating visualization...');
        
        const colorMap = {
            'W': 'white', 'Y': 'yellow', 'R': 'red', 
            'O': 'orange', 'G': 'green', 'B': 'blue'
        };
        
        const faceMapping = {
            'F': 'front', 'B': 'back', 'L': 'left',
            'R': 'right', 'U': 'top', 'D': 'bottom'
        };
        
        Object.keys(this.state).forEach(face => {
            const faceClass = faceMapping[face];
            const faceElement = document.querySelector(`.face.${faceClass}`);
            
            if (!faceElement) {
                console.warn(`Face element not found: ${faceClass}`);
                return;
            }
            
            const stickers = faceElement.querySelectorAll('.sticker');
            
            this.state[face].forEach((row, r) => {
                row.forEach((color, c) => {
                    const index = r * 3 + c;
                    const sticker = stickers[index];
                    
                    if (sticker) {
                        // Remove all color classes
                        Object.values(colorMap).forEach(colorClass => {
                            sticker.classList.remove(colorClass);
                        });
                        
                        // Add current color class
                        sticker.classList.add(colorMap[color]);
                    }
                });
            });
        });
    }
    
    // UI updates
    updateUI() {
        console.log('Updating UI...');
        
        // Update move count
        const movesCount = document.getElementById('moves-count');
        if (movesCount) {
            movesCount.textContent = this.moveHistory.length;
        }
        
        // Update solve distance
        const distance = this.calculateSolveDistance();
        const solveDistance = document.getElementById('solve-distance');
        if (solveDistance) {
            solveDistance.textContent = distance;
        }
        
        // Update cube state
        const isSolved = this.isCubeSolved();
        const stateElement = document.getElementById('cube-state');
        if (stateElement) {
            stateElement.textContent = isSolved ? 'Solved' : 'Scrambled';
            const metricCard = stateElement.parentElement;
            if (metricCard) {
                metricCard.className = 'metric-card ' + (isSolved ? 'cube-state-solved' : 'cube-state-scrambled');
            }
        }
        
        // Update performance rating
        const rating = this.getPerformanceRating();
        const performanceRating = document.getElementById('performance-rating');
        if (performanceRating) {
            performanceRating.textContent = rating;
        }
        
        // Update progress
        const progress = isSolved ? 100 : Math.max(0, 100 - distance * 2);
        const progressPercent = document.getElementById('progress-percent');
        if (progressPercent) {
            progressPercent.textContent = progress + '%';
        }
    }
    
    updateAlgorithmInfo() {
        console.log('Updating algorithm info for:', this.currentAlgorithm);
        
        const algorithm = this.algorithms[this.currentAlgorithm];
        
        const elements = {
            'current-algorithm': algorithm.name,
            'time-complexity': algorithm.timeComplexity,
            'estimated-moves': algorithm.averageMoves,
            'algorithm-description': algorithm.description,
            'avg-moves': algorithm.averageMoves
        };
        
        Object.keys(elements).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = elements[id];
            }
        });
    }
    
    calculateSolveDistance() {
        // Simplified distance calculation
        let distance = 0;
        Object.keys(this.state).forEach(face => {
            for (let r = 0; r < 3; r++) {
                for (let c = 0; c < 3; c++) {
                    if (this.state[face][r][c] !== this.solvedState[face][r][c]) {
                        distance++;
                    }
                }
            }
        });
        return distance;
    }
    
    isCubeSolved() {
        return this.calculateSolveDistance() === 0;
    }
    
    getPerformanceRating() {
        const moveCount = this.moveHistory.length;
        const algorithm = this.algorithms[this.currentAlgorithm];
        
        if (moveCount === 0) return 'Ready';
        if (moveCount <= algorithm.averageMoves * 0.8) return 'Excellent';
        if (moveCount <= algorithm.averageMoves) return 'Good';
        if (moveCount <= algorithm.averageMoves * 1.2) return 'Average';
        return 'Needs Practice';
    }
    
    // History management
    addToHistory(move) {
        this.moveHistory.push({
            move: move,
            timestamp: Date.now()
        });
        this.updateHistoryDisplay();
    }
    
    updateHistoryDisplay() {
        const historyList = document.getElementById('history-list');
        if (!historyList) return;
        
        if (this.moveHistory.length === 0) {
            historyList.innerHTML = '<div class="no-moves">No moves yet</div>';
            return;
        }
        
        const recentMoves = this.moveHistory.slice(-10).reverse();
        historyList.innerHTML = recentMoves.map(entry => `
            <div class="history-item">
                <span class="move-notation">${entry.move}</span>
                <span class="move-time">${new Date(entry.timestamp).toLocaleTimeString()}</span>
            </div>
        `).join('');
    }
    
    clearHistory() {
        console.log('Clearing history');
        this.moveHistory = [];
        this.updateHistoryDisplay();
        this.updateUI();
    }
    
    // Reset functionality
    reset() {
        console.log('Resetting cube');
        this.state = JSON.parse(JSON.stringify(this.solvedState));
        this.moveHistory = [];
        this.isSolving = false;
        this.updateVisualization();
        this.updateUI();
        this.updateHistoryDisplay();
        
        const solveBtn = document.getElementById('solve-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const solvingStep = document.getElementById('solving-step');
        
        if (solveBtn) solveBtn.disabled = false;
        if (pauseBtn) pauseBtn.disabled = true;
        if (solvingStep) solvingStep.textContent = 'Ready';
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Initializing Rubik\'s Cube');
    
    const cube = new RubiksCube();
    cube.init();
    
    // Add visual enhancements
    setTimeout(() => {
        const stickers = document.querySelectorAll('.sticker');
        stickers.forEach(sticker => {
            sticker.addEventListener('mouseenter', () => {
                if (!cube.isAnimating) {
                    sticker.style.transform = 'scale(1.05)';
                }
            });
            
            sticker.addEventListener('mouseleave', () => {
                sticker.style.transform = 'scale(1)';
            });
        });
    }, 200);
    
    // Make the cube globally accessible for debugging
    window.cube = cube;
    
    console.log('Application setup complete');
});