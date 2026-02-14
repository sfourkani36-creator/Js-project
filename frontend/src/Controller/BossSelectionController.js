import AssetConfig from '../config/AssetConfig.js';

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

document.querySelectorAll('.boss-card').forEach(card => {
    card.addEventListener('mouseenter', playCursor);
    card.addEventListener('click', () => {
        playSelect();
        const isGaster = card.classList.contains('gaster');
        
        if (isGaster) {
            const msg = document.getElementById('gaster-msg');
            msg.style.display = 'flex';
            setTimeout(() => {
                localStorage.setItem('selectedBoss', 'gaster');
                window.location.href = 'fight.html';
            }, 3000);
        } else {
            const boss = card.classList.contains('sans') ? 'sans' : 'papyrus';
            localStorage.setItem('selectedBoss', boss);
            setTimeout(() => {
                window.location.href = 'fight.html';
            }, 200);
        }
    });
});

document.getElementById('back-btn').addEventListener('mouseenter', playCursor);
document.getElementById('back-btn').addEventListener('click', () => {
    playSelect();
    setTimeout(() => {
        window.location.href = 'mainmenu.html';
    }, 200);
});