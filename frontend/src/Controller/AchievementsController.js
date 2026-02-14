import AssetConfig from '../config/AssetConfig.js';

document.addEventListener('DOMContentLoaded', () => {
    const playerId = localStorage.getItem('playerId');
    if (!playerId || playerId === 'Guest') {
        document.getElementById('player-id').textContent = `PLAYER ID: Guest (Login to save)`;
    } else {
        document.getElementById('player-id').textContent = `PLAYER ID: ${playerId}`;
    }

    const selectSound = new Audio(AssetConfig.audio.menuSelect);
    const cursorSound = new Audio(AssetConfig.audio.menuCursor);

    function playSelect() {
        selectSound.currentTime = 0;
        selectSound.play().catch(() => {});
    }

    function playCursor() {
        cursorSound.currentTime = 0;
        cursorSound.play().catch(() => {});
    }

    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        backBtn.addEventListener('mouseenter', playCursor);
        backBtn.addEventListener('click', () => {
            playSelect();
            setTimeout(() => {
                window.location.href = 'mainmenu.html';
            }, 200);
        });
    }

    async function loadAchievements() {
        let achievements = JSON.parse(localStorage.getItem('achievements') || '{}');
        
        if (playerId && playerId !== 'Guest') {
            try {
                const res = await fetch(`http://localhost:3000/api/achievements/${playerId}`);
                const data = await res.json();
                if (data.success) {
                    achievements = data.achievements;
                    localStorage.setItem('achievements', JSON.stringify(achievements));
                }
            } catch (e) {
                console.error("Failed to fetch achievements", e);
            }
        }

        if (achievements.defeated_sans) {
            document.getElementById('sans-ach').classList.add('unlocked');
        }
        if (achievements.defeated_papyrus) {
            document.getElementById('papyrus-ach').classList.add('unlocked');
        }
        if (achievements.defeated_gaster) {
            document.getElementById('gaster-ach').classList.add('unlocked');
        }

        if (achievements.no_hit_sans || achievements.no_hit_papyrus || achievements.no_hit_gaster) {
            document.getElementById('no-hit-ach').classList.add('unlocked');
        }

        if (achievements.no_items_sans || achievements.no_items_papyrus || achievements.no_items_gaster) {
            document.getElementById('no-items-ach').classList.add('unlocked');
        }

        if (achievements.genocide_master) {
            document.getElementById('genocide-master-ach').classList.add('unlocked');
        }
    }

    loadAchievements();
});
