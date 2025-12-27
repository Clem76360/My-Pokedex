// --- 1. PARTICULES HEADER ---
particlesJS("particles-js", {
  "particles": {
    "number": { "value": 170, "density": { "enable": true, "value_area": 800 } },
    "color": { "value": ["#33ffd8", "#ffffff", "#00ccff", "#70ffeb"] },
    "shape": { "type": "circle" },
    "opacity": { "value": 0.7, "random": true },
    "size": { "value": 3, "random": true },
    "move": { "enable": true, "speed": 1.8, "random": true, "out_mode": "out" }
  },
  "interactivity": { "events": { "onhover": { "enable": false } } }
});

// --- 2. LOGIQUE POKÉDEX ---
let ownedPokemon = JSON.parse(localStorage.getItem('pokedex_save')) || [];
let shinyPokemon = JSON.parse(localStorage.getItem('pokedex_shiny')) || [];

const gens = [
    { name: "Gen 1", start: 1, end: 151 }, { name: "Gen 2", start: 152, end: 251 },
    { name: "Gen 3", start: 252, end: 386 }, { name: "Gen 4", start: 387, end: 493 },
    { name: "Gen 5", start: 494, end: 649 }, { name: "Gen 6", start: 650, end: 721 },
    { name: "Gen 7", start: 722, end: 809 }, { name: "Gen 8", start: 810, end: 905 },
    { name: "Gen 9", start: 906, end: 1025 }
];
let currentGen = gens[0];

const canvas = document.getElementById('snow-canvas');
const ctx = canvas.getContext('2d');
let flakes = [];

// Fonction pour ajuster la taille du canvas au contenu réel
function resizeSnow() {
    canvas.width = window.innerWidth;
    canvas.height = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
}

function updateAllStats() {
    const combined = new Set([...ownedPokemon, ...shinyPokemon]);
    document.getElementById('owned-count').innerText = combined.size;
    const genOwned = Array.from(combined).filter(id => id >= currentGen.start && id <= currentGen.end).length;
    const genTotal = currentGen.end - currentGen.start + 1;
    document.getElementById('gen-stats-display').innerHTML = 
        `Génération actuelle : <span>${genOwned}</span> / ${genTotal} (${Math.round((genOwned/genTotal)*100)}%)`;
}

function renderPokedex() {
    const grid = document.getElementById('pokedex-grid');
    grid.innerHTML = '';
    for(let i = currentGen.start; i <= currentGen.end; i++) {
        const isOwned = ownedPokemon.includes(i);
        const isShiny = shinyPokemon.includes(i);
        const imgUrl = isShiny 
            ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${i}.png`
            : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${i}.png`;

        const card = document.createElement('div');
        card.className = `card ${isOwned ? 'owned' : ''} ${isShiny ? 'is-shiny' : ''}`;
        card.innerHTML = `
            <span class="shiny-star ${isShiny ? 'active' : ''}">★</span>
            <img src="${imgUrl}" loading="lazy" id="img-${i}">
            <p>#${i}</p>
        `;

        const star = card.querySelector('.shiny-star');
        star.onclick = (e) => {
            e.stopPropagation();
            const imgEl = document.getElementById(`img-${i}`);
            if (shinyPokemon.includes(i)) {
                shinyPokemon = shinyPokemon.filter(p => p !== i);
                star.classList.remove('active');
                card.classList.remove('is-shiny');
                imgEl.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${i}.png`;
            } else {
                shinyPokemon.push(i);
                star.classList.add('active');
                card.classList.add('is-shiny');
                imgEl.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${i}.png`;
            }
            localStorage.setItem('pokedex_shiny', JSON.stringify(shinyPokemon));
            updateAllStats();
        };

        card.onclick = () => {
            if (ownedPokemon.includes(i)) {
                ownedPokemon = ownedPokemon.filter(p => p !== i);
            } else {
                ownedPokemon.push(i);
            }
            localStorage.setItem('pokedex_save', JSON.stringify(ownedPokemon));
            card.classList.toggle('owned');
            updateAllStats();
        };
        grid.appendChild(card);
    }
    updateAllStats();
    // On attend un tout petit peu que le DOM se mette à jour pour retailler la neige
    setTimeout(resizeSnow, 50); 
}

// --- CLASSE ET ANIMATION NEIGE ---
class Flake {
    constructor() { this.reset(true); } // true pour éparpiller au début
    reset(initial = false) {
        this.x = Math.random() * canvas.width;
        this.y = initial ? Math.random() * canvas.height : -10;
        this.s = Math.random() * 2 + 1;
        this.v = Math.random() * 1 + 0.5;
    }
    update() {
        this.y += this.v;
        if (this.y > canvas.height) { this.reset(); }
    }
    draw() {
        ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
        ctx.beginPath(); ctx.arc(this.x, this.y, this.s, 0, Math.PI * 2); ctx.fill();
    }
}

function initSnow() {
    resizeSnow();
    flakes = [];
    for(let i=0; i<300; i++) flakes.push(new Flake());
}

function anim() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    flakes.forEach(f => { f.update(); f.draw(); });
    requestAnimationFrame(anim);
}

// Lancement
window.addEventListener('resize', resizeSnow);
function createFilters() {
    const container = document.getElementById('gen-filters');
    gens.forEach(gen => {
        const btn = document.createElement('button');
        btn.className = `gen-btn ${gen === currentGen ? 'active' : ''}`;
        btn.innerText = gen.name;
        btn.onclick = () => {
            currentGen = gen;
            document.querySelectorAll('.gen-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderPokedex();
        };
        container.appendChild(btn);
    });
}

createFilters();
renderPokedex();
initSnow(); // Initialise après le premier rendu
anim();