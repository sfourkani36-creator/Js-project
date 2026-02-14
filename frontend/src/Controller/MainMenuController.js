import AssetConfig from '../config/AssetConfig.js';

document.addEventListener('DOMContentLoaded', async () => {
    const storyModeBtn = document.getElementById('story-mode');
    const freeplayBtn = document.getElementById('freeplay');
    const achievementsBtn = document.getElementById('achievements-btn');
    const exitBtn = document.querySelector('.menu-btn.exit');
    const overlay = document.getElementById('message-overlay');
    const messageText = document.getElementById('message-text');
    const achievementList = document.getElementById('achievement-list');
    const playerIdDisplay = document.getElementById('player-id-display');

    const selectSound = new Audio(AssetConfig.audio.menuSelect);
    const cursorSound = new Audio(AssetConfig.audio.menuCursor);
    const menuMusic = new Audio(AssetConfig.audio.menuMusic);
    menuMusic.loop = true;
    menuMusic.volume = 0.5;
    menuMusic.play().catch(() => {
        console.log("Autoplay blocked. Music will start on interaction.");
    });

    
    document.addEventListener('click', () => {
        if (menuMusic.paused) {
            menuMusic.play().catch(() => {});
        }
    }, { once: true });

    const playerId = localStorage.getItem('playerId') || 'Guest_' + Math.floor(Math.random() * 1000);
    localStorage.setItem('playerId', playerId);
    playerIdDisplay.textContent = `PLAYER ID: ${playerId}`;

    function playSelect() {
        selectSound.currentTime = 0;
        selectSound.play().catch(() => {});
    }

    function playCursor() {
        cursorSound.currentTime = 0;
        cursorSound.play().catch(() => {});
    }

    document.querySelectorAll('.menu-btn').forEach(btn => {
        btn.addEventListener('mouseenter', playCursor);
    });

    function showMessage(text) {
        if (messageText) messageText.textContent = text;
        if (overlay) overlay.classList.remove('hidden');
        setTimeout(() => {
            if (overlay) overlay.classList.add('hidden');
        }, 2000);
    }

    if (storyModeBtn) {
        storyModeBtn.addEventListener('click', () => {
            playSelect();
            showMessage("Story Mode is unavailable.");
        });
    }

    if (freeplayBtn) {
        freeplayBtn.addEventListener('click', () => {
            playSelect();
            setTimeout(() => {
                window.location.href = 'bossselection.html';
            }, 200);
        });
    }

    if (achievementsBtn) {
        achievementsBtn.onclick = null; 
        achievementsBtn.addEventListener('click', () => {
            playSelect();
            setTimeout(() => {
                window.location.href = 'achievements.html';
            }, 200);
        });
    }

    if (exitBtn) {
        exitBtn.onclick = null; 
        exitBtn.addEventListener('click', () => {
            playSelect();
            setTimeout(() => {
                localStorage.removeItem("user");
                window.location.href = "auth.html";
            }, 200);
        });
    }

    async function loadAchievements() {
        if (!playerId || playerId.toString().startsWith('Guest')) {
             const localAch = JSON.parse(localStorage.getItem('achievements') || '{}');
             displayAchievements(localAch);
             return;
        }

        try {
            const res = await fetch(`http://localhost:3000/api/achievements/${playerId}`);
            const data = await res.json();
            
            if (data.success) {
                displayAchievements(data.achievements);
            } else {
                throw new Error("Failed to load");
            }
        } catch (e) {
            console.error("Failed to load achievements", e);
            const localAch = JSON.parse(localStorage.getItem('achievements') || '{}');
            displayAchievements(localAch);
        }
    }

    function displayAchievements(achievements) {
        const keys = Object.keys(achievements).filter(k => achievements[k]);
        if (keys.length === 0) {
            achievementList.textContent = "No achievements yet. Defeat a boss!";
        } else {
            achievementList.innerHTML = '';
            keys.forEach(ach => {
                const div = document.createElement('div');
                div.className = 'achievement-item';
                div.textContent = `★ ${ach.replace(/_/g, ' ').toUpperCase()}`;
                achievementList.appendChild(div);
            });
        }
    }

    loadAchievements();

    if (overlay) {
        overlay.addEventListener('click', () => {
            overlay.classList.add('hidden');
        });
    }
});
