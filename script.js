// Classroom Tools Hub - Interactive JavaScript

// Global variables
let currentTool = 'home';
let pinnedTools = JSON.parse(localStorage.getItem('pinnedTools')) || [];

// Calculator variables
let calcDisplay = '';
let lastResult = null;

// Counter variables
let counterValue = 0;

// Timer variables
let timerInterval = null;
let timerSeconds = 300; // Default 5 minutes
let timerRunning = false;

// Stopwatch variables
let stopwatchInterval = null;
let stopwatchTime = 0;
let stopwatchRunning = false;
let lapCounter = 0;

// Scoreboard variables
let teams = JSON.parse(localStorage.getItem('teams')) || [];

// Sound effects
const sounds = {
    click: () => playBeep(800, 100),
    success: () => playBeep(1000, 200),
    alarm: () => {
        playBeep(800, 300);
        setTimeout(() => playBeep(1000, 300), 350);
        setTimeout(() => playBeep(800, 300), 700);
    },
    error: () => playBeep(400, 500)
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    loadPinnedTools();
    loadTeams();
    updateTimerDisplay();
    updateStopwatchDisplay();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
});

// Sound generation function
function playBeep(frequency, duration) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration / 1000);
    } catch (error) {
        console.log('Audio not supported');
    }
}

// Navigation functionality
function initializeNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const toolCards = document.querySelectorAll('.tool-card');
    
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tool = btn.dataset.tool;
            switchTool(tool);
            sounds.click();
        });
    });
    
    toolCards.forEach(card => {
        card.addEventListener('click', () => {
            const tool = card.dataset.tool;
            switchTool(tool);
            sounds.click();
        });
    });
}

function switchTool(tool) {
    // Update navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tool="${tool}"]`).classList.add('active');
    
    // Update sections
    document.querySelectorAll('.tool-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(tool).classList.add('active');
    
    currentTool = tool;
}

// Keyboard shortcuts
function handleKeyboardShortcuts(event) {
    if (event.ctrlKey || event.metaKey) {
        switch(event.key) {
            case '1': switchTool('calculator'); event.preventDefault(); break;
            case '2': switchTool('counter'); event.preventDefault(); break;
            case '3': switchTool('timer'); event.preventDefault(); break;
            case '4': switchTool('stopwatch'); event.preventDefault(); break;
            case '5': switchTool('scoreboard'); event.preventDefault(); break;
            case '0': switchTool('home'); event.preventDefault(); break;
        }
    }
    
    // Calculator shortcuts
    if (currentTool === 'calculator') {
        if (event.key >= '0' && event.key <= '9' || event.key === '.') {
            appendToDisplay(event.key);
            event.preventDefault();
        } else if (['+', '-', '*', '/'].includes(event.key)) {
            appendToDisplay(event.key === '*' ? '*' : event.key);
            event.preventDefault();
        } else if (event.key === 'Enter' || event.key === '=') {
            calculate();
            event.preventDefault();
        } else if (event.key === 'Escape') {
            clearCalc();
            event.preventDefault();
        } else if (event.key === 'Backspace') {
            deleteLast();
            event.preventDefault();
        }
    }
}

// Calculator Functions
function appendToDisplay(value) {
    const display = document.getElementById('calc-display');
    if (display.value === '0' || display.value === 'Error') {
        display.value = value;
    } else {
        display.value += value;
    }
    sounds.click();
    display.classList.add('pulse');
    setTimeout(() => display.classList.remove('pulse'), 300);
}

function clearCalc() {
    document.getElementById('calc-display').value = '0';
    calcDisplay = '';
    sounds.click();
}

function deleteLast() {
    const display = document.getElementById('calc-display');
    if (display.value.length > 1) {
        display.value = display.value.slice(0, -1);
    } else {
        display.value = '0';
    }
    sounds.click();
}

function calculate() {
    const display = document.getElementById('calc-display');
    try {
        // Replace × with * for calculation
        const expression = display.value.replace(/×/g, '*');
        const result = eval(expression);
        
        if (isFinite(result)) {
            display.value = result;
            lastResult = result;
            sounds.success();
            display.classList.add('bounce');
            setTimeout(() => display.classList.remove('bounce'), 600);
        } else {
            throw new Error('Invalid calculation');
        }
    } catch (error) {
        display.value = 'Error';
        sounds.error();
    }
}

// Counter Functions
function incrementCounter() {
    counterValue++;
    updateCounterDisplay();
    sounds.click();
}

function decrementCounter() {
    counterValue--;
    updateCounterDisplay();
    sounds.click();
}

function resetCounter() {
    counterValue = 0;
    updateCounterDisplay();
    sounds.success();
}

function addToCounter(amount) {
    counterValue += amount;
    updateCounterDisplay();
    sounds.click();
}

function updateCounterDisplay() {
    const display = document.getElementById('counter-value');
    display.textContent = counterValue;
    display.classList.add('bounce');
    setTimeout(() => display.classList.remove('bounce'), 600);
}

// Timer Functions
function setTimer(seconds) {
    timerSeconds = seconds;
    updateTimerDisplay();
    sounds.click();
}

function setCustomTimer() {
    const minutes = parseInt(document.getElementById('custom-minutes').value) || 0;
    const seconds = parseInt(document.getElementById('custom-seconds').value) || 0;
    timerSeconds = minutes * 60 + seconds;
    updateTimerDisplay();
    sounds.click();
}

function startTimer() {
    if (!timerRunning && timerSeconds > 0) {
        timerRunning = true;
        timerInterval = setInterval(() => {
            timerSeconds--;
            updateTimerDisplay();
            
            if (timerSeconds <= 0) {
                timerRunning = false;
                clearInterval(timerInterval);
                sounds.alarm();
                showNotification('⏰ Time\'s up!');
                document.querySelector('.timer-display').classList.add('pulse');
                setTimeout(() => document.querySelector('.timer-display').classList.remove('pulse'), 2000);
            }
        }, 1000);
        sounds.click();
    }
}

function pauseTimer() {
    if (timerRunning) {
        timerRunning = false;
        clearInterval(timerInterval);
        sounds.click();
    }
}

function resetTimer() {
    timerRunning = false;
    clearInterval(timerInterval);
    timerSeconds = 300; // Reset to 5 minutes
    updateTimerDisplay();
    sounds.click();
}

function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    const display = document.getElementById('timer-display');
    display.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Change color when time is running low
    if (timerSeconds <= 10 && timerRunning) {
        display.style.color = '#ff6b6b';
    } else {
        display.style.color = '#ffeaa7';
    }
}

// Stopwatch Functions
function startStopwatch() {
    if (!stopwatchRunning) {
        stopwatchRunning = true;
        stopwatchInterval = setInterval(() => {
            stopwatchTime++;
            updateStopwatchDisplay();
        }, 10); // Update every 10ms for precision
        sounds.click();
    }
}

function stopStopwatch() {
    if (stopwatchRunning) {
        stopwatchRunning = false;
        clearInterval(stopwatchInterval);
        sounds.click();
    }
}

function resetStopwatch() {
    stopwatchRunning = false;
    clearInterval(stopwatchInterval);
    stopwatchTime = 0;
    lapCounter = 0;
    updateStopwatchDisplay();
    document.getElementById('lap-times').innerHTML = '';
    sounds.click();
}

function recordLap() {
    if (stopwatchRunning) {
        lapCounter++;
        const lapTime = formatStopwatchTime(stopwatchTime);
        const lapElement = document.createElement('div');
        lapElement.className = 'lap-time';
        lapElement.textContent = `Lap ${lapCounter}: ${lapTime}`;
        document.getElementById('lap-times').appendChild(lapElement);
        sounds.success();
    }
}

function updateStopwatchDisplay() {
    const display = document.getElementById('stopwatch-display');
    display.textContent = formatStopwatchTime(stopwatchTime);
}

function formatStopwatchTime(time) {
    const minutes = Math.floor(time / 6000);
    const seconds = Math.floor((time % 6000) / 100);
    const centiseconds = time % 100;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${centiseconds.toString().padStart(2, '0')}`;
}

// Scoreboard Functions
function addTeam() {
    const nameInput = document.getElementById('team-name-input');
    const teamName = nameInput.value.trim();
    
    if (teamName && !teams.find(team => team.name === teamName)) {
        const newTeam = {
            id: Date.now(),
            name: teamName,
            score: 0
        };
        teams.push(newTeam);
        nameInput.value = '';
        saveTeams();
        renderTeams();
        sounds.success();
    } else {
        sounds.error();
        if (!teamName) {
            showNotification('Please enter a team name');
        } else {
            showNotification('Team name already exists');
        }
    }
}

function removeTeam(teamId) {
    teams = teams.filter(team => team.id !== teamId);
    saveTeams();
    renderTeams();
    sounds.click();
}

function updateScore(teamId, change) {
    const team = teams.find(team => team.id === teamId);
    if (team) {
        team.score += change;
        saveTeams();
        renderTeams();
        sounds.click();
    }
}

function resetAllScores() {
    teams.forEach(team => team.score = 0);
    saveTeams();
    renderTeams();
    sounds.success();
}

function renderTeams() {
    const teamsGrid = document.getElementById('teams-grid');
    teamsGrid.innerHTML = '';
    
    teams.forEach(team => {
        const teamCard = document.createElement('div');
        teamCard.className = 'team-card';
        teamCard.innerHTML = `
            <button class="remove-team-btn" onclick="removeTeam(${team.id})">×</button>
            <div class="team-name">${team.name}</div>
            <div class="team-score">${team.score}</div>
            <div class="score-controls">
                <button class="score-btn minus" onclick="updateScore(${team.id}, -1)">-</button>
                <button class="score-btn plus" onclick="updateScore(${team.id}, 1)">+</button>
            </div>
        `;
        teamsGrid.appendChild(teamCard);
    });
}

function saveTeams() {
    localStorage.setItem('teams', JSON.stringify(teams));
}

function loadTeams() {
    renderTeams();
}

// Pin/Bookmark Functions
function togglePin(toolName) {
    const index = pinnedTools.indexOf(toolName);
    if (index > -1) {
        pinnedTools.splice(index, 1);
    } else {
        pinnedTools.push(toolName);
    }
    savePinnedTools();
    loadPinnedTools();
    sounds.click();
}

function savePinnedTools() {
    localStorage.setItem('pinnedTools', JSON.stringify(pinnedTools));
}

function loadPinnedTools() {
    // Update pin button states
    document.querySelectorAll('.pin-btn').forEach(btn => {
        const tool = btn.dataset.tool;
        if (pinnedTools.includes(tool)) {
            btn.classList.add('pinned');
        } else {
            btn.classList.remove('pinned');
        }
    });
    
    // Show/hide pinned section
    const pinnedSection = document.getElementById('pinned-tools');
    const pinnedGrid = document.querySelector('.pinned-grid');
    
    if (pinnedTools.length > 0) {
        pinnedSection.style.display = 'block';
        pinnedGrid.innerHTML = '';
        
        pinnedTools.forEach(toolName => {
            const toolCard = document.querySelector(`[data-tool="${toolName}"]`).cloneNode(true);
            toolCard.classList.add('pinned-card');
            pinnedGrid.appendChild(toolCard);
            
            // Re-add click listener
            toolCard.addEventListener('click', () => {
                switchTool(toolName);
                sounds.click();
            });
        });
    } else {
        pinnedSection.style.display = 'none';
    }
}

// Add pin button event listeners
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.pin-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            togglePin(btn.dataset.tool);
        });
    });
});

// Notification system
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'sound-indicator';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Add Enter key support for team name input
document.addEventListener('DOMContentLoaded', function() {
    const teamInput = document.getElementById('team-name-input');
    if (teamInput) {
        teamInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                addTeam();
            }
        });
    }
});

// Auto-save functionality
window.addEventListener('beforeunload', function() {
    // Save current states
    localStorage.setItem('counterValue', counterValue.toString());
    localStorage.setItem('timerSeconds', timerSeconds.toString());
});

// Load saved states
document.addEventListener('DOMContentLoaded', function() {
    const savedCounter = localStorage.getItem('counterValue');
    if (savedCounter) {
        counterValue = parseInt(savedCounter);
        updateCounterDisplay();
    }
    
    const savedTimer = localStorage.getItem('timerSeconds');
    if (savedTimer) {
        timerSeconds = parseInt(savedTimer);
        updateTimerDisplay();
    }
});

// Touch/click feedback
document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.95)';
        });
        
        button.addEventListener('touchend', function() {
            this.style.transform = '';
        });
        
        button.addEventListener('mousedown', function() {
            this.style.transform = 'scale(0.95)';
        });
        
        button.addEventListener('mouseup', function() {
            this.style.transform = '';
        });
    });
});

// Prevent zoom on double tap for mobile
document.addEventListener('DOMContentLoaded', function() {
    let lastTouchEnd = 0;
    document.addEventListener('touchend', function (event) {
        const now = (new Date()).getTime();
        if (now - lastTouchEnd <= 300) {
            event.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
});

// Add visual feedback for successful actions
function addSuccessAnimation(element) {
    element.classList.add('bounce');
    setTimeout(() => element.classList.remove('bounce'), 600);
}

// Accessibility improvements
document.addEventListener('DOMContentLoaded', function() {
    // Add ARIA labels
    document.querySelectorAll('button').forEach(button => {
        if (!button.getAttribute('aria-label') && button.textContent) {
            button.setAttribute('aria-label', button.textContent.trim());
        }
    });
    
    // Add focus indicators
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            document.body.classList.add('keyboard-navigation');
        }
    });
    
    document.addEventListener('mousedown', function() {
        document.body.classList.remove('keyboard-navigation');
    });
});

console.log('🎓 Classroom Tools Hub loaded successfully!');
