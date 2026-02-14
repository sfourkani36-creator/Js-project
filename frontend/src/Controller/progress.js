

const GameProgress = {
    data: {
        score: 0,
        achievements: {
            defeatedSans: false,
            defeatedPapyrus: false
        }
    },

    load() {
        const saved = localStorage.getItem("gameProgress");
        if (saved) this.data = JSON.parse(saved);
    },

    save() {
        localStorage.setItem("gameProgress", JSON.stringify(this.data));
    },

    addScore(amount) {
        this.data.score += amount;
        this.save();
    },

    unlockAchievement(name) {
        if (!this.data.achievements[name]) {
            this.data.achievements[name] = true;
            this.save();
            alert("Achievement Unlocked!");
        }
    }
};

GameProgress.load();
