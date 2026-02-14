import GameModel from '../model/GameModel.js';
import AssetConfig from '../config/AssetConfig.js';

class Fight {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.model = new GameModel();

        this.assets = {};
        this.keys = {};

        this.selectedBoss = localStorage.getItem('selectedBoss') || 'sans';
        this.model.setBoss(this.selectedBoss);
        
        this.playerId = localStorage.getItem('playerId') || 'Guest_' + Math.floor(Math.random() * 1000);
        localStorage.setItem('playerId', this.playerId);

        this.init();
    }

    async init() {
        await this.loadAssets();
        this.setupInput();
        requestAnimationFrame(() => this.gameLoop());
    }

    async loadAssets() {
        const promises = Object.entries(AssetConfig.images).map(([k, src]) => {
            return new Promise(res => {
                const img = new Image();
                img.onload = () => { this.assets[k] = img; res(); };
                img.src = src;
            });
        });
        await Promise.all(promises);
        
        let bgmSrc = AssetConfig.audio.megalovania;
        if (this.selectedBoss === 'papyrus') bgmSrc = AssetConfig.audio.bonetrousle;
        else if (this.selectedBoss === 'gaster') bgmSrc = AssetConfig.audio.gasterTheme;

        this.bgm = new Audio(bgmSrc);
        this.bgm.loop = true;
        this.bgm.volume = 0.3;
        this.bgm.play().catch(e => console.log("Audio play failed (interaction required):", e));

     
        this.selectSound = new Audio(AssetConfig.audio.menuSelect);
        this.cursorSound = new Audio(AssetConfig.audio.menuCursor);
    }

    playSelect() {
        this.selectSound.currentTime = 0;
        this.selectSound.play().catch(() => {});
    }

    playCursor() {
        this.cursorSound.currentTime = 0;
        this.cursorSound.play().catch(() => {});
    }

    setupInput() {
        window.addEventListener('keydown', e => {
            if (!this.keys[e.key]) this.handleKeyPress(e.key);
            this.keys[e.key] = true;
        });
        window.addEventListener('keyup', e => this.keys[e.key] = false);
    }


    canPerformAction(action) {
        if (this.model.state === 'PLAYER_TURN') return true;
        if (this.model.state === 'VICTORY' && action === 'confirm') return true;
        return false;
    }

    handleKeyPress(key) {
        const m = this.model;

        if (m.state === 'GAME_OVER') {
            if (key === 'Enter' || key === 'z') {
                this.playSelect();
                window.location.reload(); 
            }
            if (key === 'Esc' || key === 'Escape') {
                window.location.href = 'mainmenu.html';
            }
            return;
        }

        if (m.state === 'VICTORY') {
            if (key === 'Enter' || key === 'z') {
                this.playSelect();
                this.saveAchievement();
                setTimeout(() => {
                    window.location.href = 'mainmenu.html';
                }, 200);
            }
            return;
        }

        if (!this.canPerformAction()) return;

        if (m.state === 'PLAYER_TURN') {
            if (m.subState === 'MAIN') {
                if (key === 'ArrowLeft') {
                    m.menuSelection = (m.menuSelection + 3) % 4;
                    this.playCursor();
                }
                if (key === 'ArrowRight') {
                    m.menuSelection = (m.menuSelection + 1) % 4;
                    this.playCursor();
                }

                if (key === 'z' || key === 'Enter') {
                    this.playSelect();
                    if (m.menuSelection === 0) { 
                        m.state = 'FIGHT_SEQUENCE';
                        m.targetX = 0;
                    } else if (m.menuSelection === 1) { 
                        m.subState = 'ACT';
                        this.updateActText();
                    } else if (m.menuSelection === 2) {
                        if (m.items.length > 0) {
                            m.subState = 'ITEM';
                            m.itemSelection = 0;
                        }
                    } else if (m.menuSelection === 3) {
                        m.subState = 'MERCY';
                        if (m.turnCount >= m.maxTurns - 2 || m.enemy.hp < 100) {
                             m.interactionText = "* SPARE (YELLOW)";
                        } else {
                             m.interactionText = "* SPARE\n* FLEE";
                        }
                    }
                }
            } else if (m.subState === 'ITEM') {
                if (key === 'ArrowUp') {
                    m.itemSelection = Math.max(0, m.itemSelection - 1);
                    this.playCursor();
                }
                if (key === 'ArrowDown') {
                    m.itemSelection = Math.min(m.items.length - 1, m.itemSelection + 1);
                    this.playCursor();
                }
                if (key === 'x') m.subState = 'MAIN';
                if (key === 'z' || key === 'Enter') {
                    this.playSelect();
                    const item = m.consumeItem(m.itemSelection);
                    m.subState = 'MSG';
                    m.interactionText = `* You ate the ${item.name}.\n* HP maxed out.`;
                }
            } else if (m.subState === 'ACT') {
                 if (key === 'z' || key === 'Enter') {
                      this.playSelect();
                      m.subState = 'MSG';
                      m.interactionText = m.enemy.name === 'sans' ? "* You tell a joke.\n* Sans laughs." : "* You cheer them on.";
                 }
                 if (key === 'x') m.subState = 'MAIN';
            } else if (m.subState === 'MERCY') {
                 if (key === 'z' || key === 'Enter') {
                      this.playSelect();
                      if (m.turnCount >= m.maxTurns - 2 || m.enemy.hp < 100) {
                           m.state = 'VICTORY';
                           m.setDialogue(["* You spared the enemy!"]);
                      } else {
                           m.subState = 'MSG';
                           m.interactionText = "* You can't spare yet.";
                      }
                 }
                 if (key === 'x') m.subState = 'MAIN';
            } else if (m.subState === 'MSG') {
                if (key === 'z' || key === 'Enter' || key === 'x') {
                     m.startEnemyTurn();
                }
            }
        }

        if (m.state === 'FIGHT_SEQUENCE' && (key === 'z' || key === 'Enter')) {
            this.playSelect();
            const damage = Math.floor(100 + Math.random() * 50);
            m.enemy.hp = Math.max(0, m.enemy.hp - damage);
            m.strikeFrame = 0;
            
            const strikeInterval = setInterval(() => {
                m.strikeFrame++;
                if (m.strikeFrame > 5) {
                    clearInterval(strikeInterval);
                    m.strikeFrame = -1;
                    m.startEnemyTurn();
                }
            }, 60);
        }
    }

    updateActText() {
        const m = this.model;
        if (m.enemy.name === 'sans') {
            m.interactionText = `* SANS - ATK 1 DEF 1\n* HP: ${m.enemy.hp}/${m.enemy.maxHp}\n* The easiest enemy.\n* Can only deal 1 damage.`;
        } else if (m.enemy.name === 'papyrus') {
            m.interactionText = `* PAPYRUS - ATK 20 DEF 20\n* HP: ${m.enemy.hp}/${m.enemy.maxHp}\n* He likes spaghetti.`;
        } else if (m.enemy.name === 'gaster') {
            m.interactionText = `* GASTER - ATK 666 DEF 666\n* HP: ${m.enemy.hp}/${m.enemy.maxHp}\n* ...`;
        }
    }

    saveAchievement() {
        const m = this.model;
        const bossName = m.enemy.name;
        let achievements = JSON.parse(localStorage.getItem('achievements') || '{}');
        
        achievements[`defeated_${bossName}`] = true;
        
        if (m.hitsTaken === 0) {
            achievements[`no_hit_${bossName}`] = true;
        }
        
        if (m.itemsUsed === 0) {
            achievements[`no_items_${bossName}`] = true;
        }

        if (achievements['defeated_sans'] && achievements['defeated_papyrus'] && achievements['defeated_gaster']) {
            achievements['genocide_master'] = true;
        }

        localStorage.setItem('achievements', JSON.stringify(achievements));
        
        if (this.playerId && !this.playerId.toString().startsWith('Guest')) {
            fetch(`http://localhost:3000/api/achievements/${this.playerId}/bulk`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(achievements)
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) console.log("Achievements autosaved to cloud.");
            })
            .catch(err => console.error("Autosave failed:", err));
        }
    }

    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }

    update() {
        const m = this.model;

        if (m.state === 'GAME_OVER') {
            if (m.frame === 0) {
                if (this.bgm) this.bgm.pause();
                const splitSound = new Audio(AssetConfig.audio.heartSplit);
                splitSound.play().catch(() => {});
            }
            if (m.frame === 60) {
                const shatterSound = new Audio(AssetConfig.audio.heartShatter);
                shatterSound.play().catch(() => {});
            }
            m.frame++;
            return;
        }

        if (m.state === 'ENEMY_TURN') {
            let dx = 0, dy = 0;
            if (this.keys.ArrowLeft) dx -= m.player.speed;
            if (this.keys.ArrowRight) dx += m.player.speed;
            if (this.keys.ArrowUp) dy -= m.player.speed;
            if (this.keys.ArrowDown) dy += m.player.speed;

            m.updatePlayerPosition(dx, dy);

            m.runAttackPattern();
            m.updateBullets();
            m.updateBlasters();
            m.checkAllCollisions();
            m.updateDialogue();

            if (m.frame > 400) m.startPlayerTurn(); 
        }

        m.frame++;
    }

    draw() {
        const { ctx, canvas, model } = this;
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (model.state === 'GAME_OVER') {
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            
            if (model.frame < 60) {
                
                ctx.fillStyle = 'red';
                const split = model.frame > 30 ? (model.frame - 30) : 0;
                this.drawHeartPath(ctx, model.player.x + 8 - split, model.player.y + 8, 16);
                this.drawHeartPath(ctx, model.player.x + 8 + split, model.player.y + 8, 16);
            } else {
                
                ctx.fillStyle = 'white';
                ctx.font = '60px VT323';
                ctx.textAlign = 'center';
                ctx.fillText("GAME OVER", centerX, 200);
                
                ctx.font = '24px VT323';
                ctx.fillText("Stay determined...", centerX, 260);
                
                ctx.font = '20px VT323';
                ctx.fillText("Press Z to restart", centerX, 350);
                ctx.fillText("Press ESC to quit", centerX, 380);
                ctx.textAlign = 'left';
            }
            return;
        }

        this.drawBoss();
        this.drawEnemyHP();
        this.drawDialogue();

        ctx.strokeStyle = 'white';
        ctx.lineWidth = 5;
        ctx.strokeRect(model.box.x, model.box.y, model.box.width, model.box.height);

        if (model.state === 'VICTORY') {
             ctx.fillStyle = 'yellow';
             ctx.font = '40px VT323';
             ctx.textAlign = 'center';
             ctx.fillText("YOU WON!", canvas.width/2, 300);
             ctx.font = '20px VT323';
             ctx.fillStyle = 'white';
             ctx.fillText("Press ENTER to return to menu", canvas.width/2, 340);
             ctx.textAlign = 'left';
             return;
        }

        if (model.state === 'ENEMY_TURN') {
            for (const b of model.bullets) {
                ctx.fillStyle = b.type === 'blue' ? '#00ccff' : 'white';
                ctx.fillRect(b.x, b.y, b.width, b.height);
                ctx.fillRect(b.x - 3, b.y - 2, b.width + 6, 4);
                ctx.fillRect(b.x - 3, b.y + b.height - 2, b.width + 6, 4);
            }

            for (const b of model.blasters) {
                ctx.save();
                ctx.translate(b.x + 20, b.y + 25);
                ctx.rotate(b.angle);
                const scaleIn = Math.min(1.0, b.charge / 30) * b.scale;
                ctx.scale(scaleIn, scaleIn);

                if (this.assets.gasterBlaster) {
                     ctx.drawImage(this.assets.gasterBlaster, -20, -25, 40, 50);
                }

                if (b.firing) {
                    const intensity = (b.life % 4 < 2) ? 'white' : '#00ccff';
                    ctx.fillStyle = intensity;
                    const beamWidth = 40 * (b.life / 100 + 0.5); 
                    ctx.fillRect(20, -beamWidth/2, 1000, beamWidth);
                } else if (b.charge > b.chargeLimit - 20) {
                     const alpha = (model.frame % 10 < 5) ? 0.4 : 0.1;
                     ctx.fillStyle = `rgba(255, 0, 0, ${alpha})`;
                     ctx.fillRect(20, -2, 1000, 4);
                }
                ctx.restore();
            }
        }

        if (model.state === 'FIGHT_SEQUENCE' && model.strikeFrame >= 0) {
            const strikeImg = this.assets[`strike${model.strikeFrame}`];
            if (strikeImg) {
                ctx.drawImage(strikeImg, canvas.width/2 - 40, 100, 80, 100);
            }
        }

        this.drawUI();
        this.drawHeart();
        this.drawHP();
        this.drawMenuText();
    }
    
    drawEnemyHP() {
        const { ctx, model, canvas } = this;
        const x = canvas.width / 2 - 100;
        const y = 50;
        const w = 200;
        const h = 15;

        ctx.fillStyle = 'gray';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(x, y, (model.enemy.hp / model.enemy.maxHp) * w, h);
        
        ctx.fillStyle = 'white';
        ctx.font = '14px VT323';
        ctx.textAlign = 'center';
        ctx.fillText(`${model.enemy.name.toUpperCase()} HP`, canvas.width/2, y - 5);
        ctx.textAlign = 'left';
    }

    drawDialogue() {
        const { ctx, model, assets } = this;
        if (!model.dialogue) return;

        const x = 400, y = 100;
        ctx.fillStyle = 'white';
        ctx.fillRect(x, y, 200, 80);
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, 200, 80);
        
        ctx.fillStyle = 'black';
        ctx.font = '16px VT323';
        ctx.fillText(model.dialogue, x + 10, y + 30);
    }

    drawMenuText() {
        const { ctx, model } = this;
        if (model.state !== 'PLAYER_TURN') return;
        
        ctx.fillStyle = 'white';
        ctx.font = '24px VT323';
        
        const startX = model.box.x + 20;
        const startY = model.box.y + 40;

        if (model.subState === 'ACT' || model.subState === 'MERCY' || model.subState === 'MSG') {
             const lines = model.interactionText.split('\n');
             lines.forEach((line, i) => ctx.fillText(line, startX, startY + i * 30));
        } else if (model.subState === 'ITEM') {
             model.items.forEach((item, i) => {
                 const prefix = (i === model.itemSelection) ? '* ' : '  ';
                 ctx.fillText(prefix + item.name, startX, startY + i * 30);
             });
        } else if (model.subState === 'MAIN') {
             ctx.fillText("* " + model.enemy.name.toUpperCase() + " stands in your way.", startX, startY);
        }
    }

    drawBoss() {
        const { ctx, model, assets, canvas } = this;
        const x = canvas.width / 2, y = 150;
        const bob = Math.sin(model.frame * 0.04) * 8;
        const size = model.enemy.size || 1.0;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size, size);

        if (model.enemy.name === 'sans') {
            if (assets.sansHead) {
               
                ctx.drawImage(assets.sansLegs, -25, 30);
                ctx.drawImage(assets.sansTorso, -30, 5);
                ctx.drawImage(assets.sansHead, -20, -20);
            }
        } else if (model.enemy.name === 'papyrus') {
            if (assets.papyrus) {
                 const sw = assets.papyrus.width;
                 const sh = assets.papyrus.height;
                 ctx.drawImage(assets.papyrus, 
                    0, 0, sw, sh,
                    -40, -60 + bob * 0.3, 80, 120
                 );
            }
        } else if (model.enemy.name === 'gaster') {
            if (assets.gaster) {
                 const sw = assets.gaster.width;
                 const sh = assets.gaster.height;
                 
                 ctx.globalAlpha = 0.8;
                 ctx.drawImage(assets.gaster, 
                    0, 0, sw, sh,
                    -40, -60 + bob * 0.2, 80, 120
                 );

                 if (model.frame % 20 < 5) {
                    ctx.globalAlpha = 0.3;
                    ctx.filter = 'invert(1)';
                    ctx.drawImage(assets.gaster, 
                        0, 0, sw, sh,
                        -45 + Math.random()*10, -60 + bob * 0.2, 80, 120
                    );
                 }
            }
        }
        
        ctx.restore();
    }

    drawUI() {
        const { ctx, assets, model } = this;
        const y = 430;
        ['uiFight','uiAct','uiItem','uiMercy'].forEach((n,i)=>{
            const img = model.menuSelection === i && model.state==='PLAYER_TURN'
                ? assets[n+'H'] : assets[n];
            if (img) ctx.drawImage(img, 30 + i*155, y);
        });
    }

    drawHeart() {
        const { ctx, model } = this;
        let x, y;

        if (model.state === 'PLAYER_TURN') {
            x = 45 + model.menuSelection * 155;
            y = 446;
        } else {
            x = model.player.x;
            y = model.player.y;
        }

        ctx.fillStyle = 'red';
        this.drawHeartPath(ctx, x + 8, y + 8, 16);
    }

    drawHeartPath(ctx, x, y, s) {
        ctx.beginPath();
        ctx.moveTo(x, y + s/4);
        ctx.bezierCurveTo(x, y, x - s/2, y, x - s/2, y + s/4);
        ctx.bezierCurveTo(x - s/2, y + s*0.6, x, y + s*0.7, x, y + s);
        ctx.bezierCurveTo(x, y + s*0.7, x + s/2, y + s*0.6, x + s/2, y + s/4);
        ctx.bezierCurveTo(x + s/2, y, x, y, x, y + s/4);
        ctx.fill();
    }

    drawHP() {
        const { ctx, model } = this;
        ctx.fillStyle = 'white';
        ctx.font = '20px VT323';
        ctx.fillText(`${this.playerId}   LV 19`, 30, 410);
        ctx.fillStyle = 'red';
        ctx.fillRect(250, 395, 100, 20);
        ctx.fillStyle = 'yellow';
        ctx.fillRect(250, 395, (model.player.hp / model.player.maxHp) * 100, 20);
        ctx.fillText(`HP ${model.player.hp}/${model.player.maxHp}`, 370, 410);
    }
}

new Fight(); 