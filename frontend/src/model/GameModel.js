export default class GameModel {
    constructor() {
        this.state = 'PLAYER_TURN'; 
        this.subState = 'MAIN'; 
        this.frame = 0;

        this.turnCount = 0;
        this.maxTurns = 15;

        this.box = { x: 180, y: 250, width: 280, height: 140 };

        this.player = {
            x: 320,
            y: 320,
            size: 16,
            speed: 4,
            hp: 92,
            maxHp: 92,
            invulnerable: 0,
            vx: 0,
            vy: 0
        };
        
        this.items = [
            { name: 'Butterscotch Pie', heal: 99 },
            { name: 'Instant Noodles', heal: 90 },
            { name: 'Steak in the Shape of Mettaton', heal: 60 },
            { name: 'Legendary Hero', heal: 40 },
        ];

        this.menuSelection = 0; 
        this.itemSelection = 0;
        this.actSelection = 0;

        this.interactionText = '';

        this.bullets = [];
        this.blasters = [];

        this.attackIndex = -1;

        this.targetX = 0;
        this.strikeFrame = -1;

        this.dialogue = '';
        this.dialogueQueue = [];
        this.dialogueTimer = 0;

        this.hitsTaken = 0;
        this.itemsUsed = 0;

        this.enemy = { name: 'sans', hp: 1, maxHp: 1, size: 1.0 };
    }

    setBoss(name) {
        this.enemy = { name, hp: 100, maxHp: 100, size: 1.0 };
        if (name === 'sans') {
            this.enemy.hp = 1000;
            this.enemy.maxHp = 1000;
        } else if (name === 'papyrus') {
            this.enemy.size = 1.4;
            this.enemy.hp = 1500;
            this.enemy.maxHp = 1500;
        } else if (name === 'gaster') {
            this.enemy.size = 1.8;
            this.enemy.hp = 5000;
            this.enemy.maxHp = 5000;
        }
    }

    startEnemyTurn() {
        if (this.enemy.hp <= 0) {
            this.state = 'VICTORY';
            this.setDialogue(["* YOU WON!"]);
            return;
        }

        this.state = 'ENEMY_TURN';
        this.subState = 'MAIN';
        this.frame = 0;
        this.bullets = [];
        this.blasters = [];
        this.turnCount++;
        this.attackIndex++;

        let lines = [["* ..."]];
        if (this.enemy.name === 'sans') {
            lines = [
                ["* heya.", "* you've been busy, huh?"],
                ["* let's see how you dodge this."],
                ["* bones are kinda my thing."],
                ["* you're gonna have a bad time."],
                ["* still going, huh?"],
                ["* you really like that knife."]
            ];
        } else if (this.enemy.name === 'papyrus') {
             lines = [
                ["* NYEH HEH HEH!"],
                ["* BEHOLD MY SPECIAL ATTACK!"],
                ["* YOU'RE BLUE NOW!", "* THAT'S MY ATTACK!"],
                ["* I, THE GREAT PAPYRUS, WILL STOP YOU!"]
            ];
        } else if (this.enemy.name === 'gaster') {
             lines = [
                ["* ..."],
                ["* DARKER", "* DARKER", "* YET DARKER"],
                ["* THE SHADOWS CUTTING DEEPER"],
                ["* THIS NEXT EXPERIMENT...", "* SEEMS...", "* VERY...", "* INTERESTING."]
            ];
        }

        const speech = lines[this.attackIndex % lines.length];
        this.setDialogue(speech || ["* ..."]);
    }

    startPlayerTurn() {
        if (this.enemy.hp <= 0) {
            this.state = 'VICTORY';
            this.setDialogue(["* YOU WON!"]);
            return;
        }
        this.state = 'PLAYER_TURN';
        this.subState = 'MAIN';
        this.menuSelection = 0;
        this.bullets = [];
        this.blasters = [];
        this.frame = 0;
    }
    
    consumeItem(index) {
        const item = this.items[index];
        if (item) {
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + item.heal);
            this.items.splice(index, 1);
            this.itemsUsed++;
            return item;
        }
        return null;
    }

    updatePlayerPosition(dx, dy) {
        const p = this.player;
        p.vx = dx;
        p.vy = dy;

        p.x = Math.max(this.box.x, Math.min(this.box.x + this.box.width - p.size, p.x + dx));
        p.y = Math.max(this.box.y, Math.min(this.box.y + this.box.height - p.size, p.y + dy));

        if (p.invulnerable > 0) p.invulnerable--;
    }

    spawnBone(x, y, vx, vy, w, h, type = 'white') {
        this.bullets.push({ x, y, vx, vy, width: w, height: h, type });
    }

    updateBullets() {
        for (const b of this.bullets) {
            b.x += b.vx;
            b.y += b.vy;
        }
        this.bullets = this.bullets.filter(b => 
            b.x + b.width > this.box.x - 100 && 
            b.x < this.box.x + this.box.width + 100 &&
            b.y + b.height > this.box.y - 100 &&
            b.y < this.box.y + this.box.height + 100
        );
    }

    checkCollisions() {
        const p = this.player;
        if (p.invulnerable > 0) return;

        for (const b of this.bullets) {
            if (p.x < b.x + b.width && p.x + p.size > b.x && p.y < b.y + b.height && p.y + p.size > b.y) {
                if (b.type === 'blue' && p.vx === 0 && p.vy === 0) continue;
                p.hp = Math.max(0, p.hp - 1);
                p.invulnerable = 30;
                this.hitsTaken++;
                break;
            }
        }
    }

    spawnBlaster(x, y, angle = 0, scale = 1, delay = 60, life = 80) {
        this.blasters.push({ x, y, angle, scale, charge: 0, chargeLimit: delay, firing: false, life });
    }

    updateBlasters() {
        for (const b of this.blasters) {
            b.charge++;
            if (b.charge > b.chargeLimit) b.firing = true;
            if (b.firing) b.life--;
        }
        this.blasters = this.blasters.filter(b => b.life > 0);
    }

    checkBlasterCollisions() {
        const p = this.player;
        if (p.invulnerable > 0) return;

        for (const b of this.blasters) {
            if (!b.firing) continue;
            
           
            const beamWidth = 30 * b.scale;
            if (Math.abs(Math.cos(b.angle)) > 0.8) { 
                if (p.y < b.y + beamWidth && p.y + p.size > b.y - beamWidth) {
                     p.hp = Math.max(0, p.hp - 2);
                     p.invulnerable = 20;
                     this.hitsTaken++;
                }
            } else { 
                if (p.x < b.x + beamWidth && p.x + p.size > b.x - beamWidth) {
                     p.hp = Math.max(0, p.hp - 2);
                     p.invulnerable = 20;
                     this.hitsTaken++;
                }
            }
        }
    }

    runAttackPattern() {
        const box = this.box;
        const p = this.player;

        if (this.enemy.name === 'sans') {
            const patternIndex = this.attackIndex % 6;
            if (patternIndex === 0) { 
                if (this.frame % 40 === 0) {
                    this.spawnBone(box.x + box.width, box.y + box.height - 40, -4, 0, 10, 40);
                    this.spawnBone(box.x + box.width, box.y, -4, 0, 10, 40);
                }
            } else if (patternIndex === 1) { 
                if (this.frame === 30 || this.frame === 90) {
                     this.spawnBlaster(p.x - 20, box.y - 60, 1.57, 1.0, 40);
                }
            } else if (patternIndex === 2) { 
                if (this.frame % 20 === 0) {
                    const h = 20 + Math.random() * 40;
                    this.spawnBone(box.x + box.width, box.y + box.height - h, -5, 0, 12, h);
                }
            } else if (patternIndex === 3) { 
                if (this.frame % 30 === 0) {
                    this.spawnBone(box.x, box.y + Math.random()*box.height, 4, 0, 40, 10);
                }
            } else if (patternIndex === 4) {
                if (this.frame % 40 === 0) {
                    const angle = (this.frame / 40) * 0.5;
                    this.spawnBlaster(box.x + box.width/2 + Math.cos(angle)*100, box.y + box.height/2 + Math.sin(angle)*100, angle + 3.14, 0.8, 30);
                }
            } else { 
                if (this.frame === 50) this.spawnBlaster(box.x - 40, box.y - 40, 0.78, 1.2, 50);
                if (this.frame === 100) this.spawnBlaster(box.x + box.width + 10, box.y - 40, 2.35, 1.2, 50);
            }
        } else if (this.enemy.name === 'papyrus') {
            const patternIndex = this.attackIndex % 5;
            if (patternIndex === 0) { 
                if (this.frame % 60 === 0) {
                    this.spawnBone(box.x + box.width, box.y + box.height - 35, -3, 0, 15, 35, this.frame % 120 === 0 ? 'blue' : 'white');
                }
            } else if (patternIndex === 1) { 
                if (this.frame % 80 === 0) {
                    this.spawnBone(box.x + box.width, box.y, -3, 0, 12, 40);
                    this.spawnBone(box.x + box.width, box.y + box.height - 40, -3, 0, 12, 40);
                }
            } else if (patternIndex === 2) {
                const gapY = 40 + Math.sin(this.frame * 0.05) * 30;
                if (this.frame % 10 === 0) {
                    this.spawnBone(box.x + box.width, box.y, -4, 0, 10, gapY);
                    this.spawnBone(box.x + box.width, box.y + gapY + 50, -4, 0, 10, box.height - gapY - 50);
                }
            } else if (patternIndex === 3) { 
                 if (this.frame % 40 === 0) {
                    this.spawnBone(box.x, box.y + Math.random()*box.height, 5, 0, 30, 15);
                 }
            } else { 
                 if (this.frame % 100 === 0) {
                    this.spawnBone(box.x + box.width, box.y, -4, 0, 20, 50);
                    this.spawnBone(box.x + box.width, box.y + 110, -4, 0, 20, 30);
                 }
            }
        } else if (this.enemy.name === 'gaster') {
            const patternIndex = this.attackIndex % 5;
            if (patternIndex === 0) { 
                if (this.frame % 15 === 0) this.spawnBone(box.x + Math.random()*box.width, box.y - 20, 0, 5, 10, 30);
            } else if (patternIndex === 1) {
                if (this.frame === 40) {
                    this.spawnBlaster(box.x - 60, p.y - 20, 0, 1.5, 30);
                    this.spawnBlaster(box.x + box.width + 20, p.y - 20, 3.14, 1.5, 30);
                }
            } else if (patternIndex === 2) { 
                if (this.frame % 30 === 0) {
                    this.spawnBlaster(box.x + box.width/2, box.y - 50, this.frame * 0.1, 1.0, 20);
                }
            } else if (patternIndex === 3) { 
                 if (this.frame % 60 === 0) {
                     for(let i=0; i<4; i++) this.spawnBone(box.x + i*70, box.y, 0, 4, 10, 30);
                     for(let i=0; i<4; i++) this.spawnBone(box.x, box.y + i*35, 6, 0, 30, 10);
                 }
            } else {
                if (this.frame % 50 === 0) {
                    const side = Math.random() > 0.5;
                    if (side) this.spawnBone(box.x - 20, p.y - 5, 6, 0, 40, 10);
                    else this.spawnBone(box.x + box.width, p.y - 5, -6, 0, 40, 10);
                }
            }
        }
    }

    checkAllCollisions() {
        this.checkCollisions();
        this.checkBlasterCollisions();
        
        if (this.player.hp <= 0 && this.state !== 'GAME_OVER') {
            this.state = 'GAME_OVER';
            this.frame = -1; 
        }
    }

    setDialogue(lines, duration = 120) {
        this.dialogueQueue = Array.isArray(lines) ? [...lines] : ["..."];
        this.dialogue = '';
        this.dialogueTimer = duration;
    }

    updateDialogue() {
        if (this.dialogueQueue.length === 0) {
            this.dialogue = '';
            return;
        }
        const line = this.dialogueQueue[0];
        if (this.dialogue.length < line.length && this.frame % 2 === 0) {
            this.dialogue += line[this.dialogue.length];
        }
        this.dialogueTimer--;
        if (this.dialogueTimer <= 0) {
            this.dialogueQueue.shift();
            this.dialogue = '';
            this.dialogueTimer = 120;
        }
    }
}
