/* ==========================================================================
   SAKURA UI - INTERACTIVE SCRIPT & ANIMATIONS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- CANVAS ANIMATION SETUP ---
    const canvas = document.getElementById('sakura-canvas');
    const ctx = canvas.getContext('2d');

    // Resize canvas to fill window
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Palettes matching CSS styles
    const pinkShades = [
        'rgba(255, 229, 236, 0.85)', // sakura-light
        'rgba(255, 179, 193, 0.85)', // sakura-medium
        'rgba(255, 117, 143, 0.85)', // sakura-dark
        'rgba(255, 77, 109, 0.85)'   // sakura-rose
    ];

    // Petal class definition
    class Petal {
        constructor(isBurst = false, originX = 0, originY = 0) {
            this.reset(isBurst, originX, originY);
        }

        reset(isBurst = false, originX = 0, originY = 0) {
            this.r = Math.random() * 8 + 6; // size radius
            
            if (isBurst) {
                // Burst out from a specific point
                this.x = originX;
                this.y = originY;
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 6 + 2;
                this.speedX = Math.cos(angle) * speed;
                this.speedY = Math.sin(angle) * speed;
                this.opacity = Math.random() * 0.4 + 0.6; // Higher opacity for burst
            } else {
                // Normal rain from top
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * -canvas.height - 20;
                this.speedX = Math.random() * 1.5 - 0.5; // Base drift
                this.speedY = Math.random() * 1.5 + 1.0; // Fall speed
                this.opacity = Math.random() * 0.5 + 0.35;
            }

            this.rotation = Math.random() * Math.PI;
            this.rotationSpeed = Math.random() * 0.02 - 0.01;
            this.color = pinkShades[Math.floor(Math.random() * pinkShades.length)];
            
            // Swing effect (simulating wind sway)
            this.swing = Math.random() * Math.PI;
            this.swingSpeed = Math.random() * 0.02 + 0.01;
            
            // Scale deformation
            this.scaleX = Math.random() * 0.4 + 0.6;
        }

        update(globalWind, mousePos, enableMouseWind) {
            // Apply sway
            this.swing += this.swingSpeed;
            const sway = Math.sin(this.swing) * 0.4;

            // Apply global wind
            this.x += this.speedX + globalWind + sway;
            this.y += this.speedY;

            // Rotate
            this.rotation += this.rotationSpeed;

            // Interactive wind from mouse
            if (enableMouseWind && mousePos.x !== null) {
                const dx = this.x - mousePos.x;
                const dy = this.y - mousePos.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    const force = (150 - dist) / 150; // stronger closer to mouse
                    this.x += (dx / dist) * force * 5;
                    this.y += (dy / dist) * force * 3;
                }
            }

            // Recycle if off-screen (bottom or sides)
            if (this.y > canvas.height + 20 || 
                this.x < -20 || 
                this.x > canvas.width + 20) {
                this.reset(false);
            }
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.scale(this.scaleX, 1);
            
            // Draw cherry blossom petal shape using Bezier curves
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-this.r, -this.r / 2, -this.r, this.r * 1.5, 0, this.r * 2);
            ctx.bezierCurveTo(this.r, this.r * 1.5, this.r, -this.r / 2, 0, 0);
            
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.opacity;
            ctx.fill();
            
            // Draw a subtle darker line in the middle of the petal for details
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, this.r * 1.2);
            ctx.strokeStyle = 'rgba(201, 24, 74, 0.15)';
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.restore();
        }
    }

    // --- ANIMATION CONTROLLER ---
    let petals = [];
    let petalCountInput = document.getElementById('petal-count');
    let windSpeedInput = document.getElementById('wind-speed');
    let mouseWindInput = document.getElementById('mouse-wind');
    
    let petalCountVal = document.getElementById('petal-count-val');
    let windSpeedVal = document.getElementById('wind-speed-val');

    let globalWind = parseFloat(windSpeedInput.value) * 0.5;
    let mousePos = { x: null, y: null };

    // Initialize petals array
    function initPetals() {
        const count = parseInt(petalCountInput.value);
        petals = [];
        for (let i = 0; i < count; i++) {
            const petal = new Petal();
            // Start scattered randomly across height initially so it doesn't look like they all rain from top at once
            petal.y = Math.random() * canvas.height;
            petals.push(petal);
        }
    }
    initPetals();

    // Mouse Move listener for interactive wind
    window.addEventListener('mousemove', (e) => {
        mousePos.x = e.clientX;
        mousePos.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mousePos.x = null;
        mousePos.y = null;
    });

    // Handle settings changes
    petalCountInput.addEventListener('input', () => {
        petalCountVal.textContent = petalCountInput.value;
        adjustPetalsCount();
    });

    function adjustPetalsCount() {
        const targetCount = parseInt(petalCountInput.value);
        if (petals.length < targetCount) {
            while (petals.length < targetCount) {
                petals.push(new Petal());
            }
        } else if (petals.length > targetCount) {
            petals.splice(targetCount);
        }
    }

    windSpeedInput.addEventListener('input', () => {
        const val = parseFloat(windSpeedInput.value);
        globalWind = val * 0.5;
        
        // Text labels for breeze
        if (val === 0) windSpeedVal.textContent = "Still Air";
        else if (val > 0 && val <= 1.5) windSpeedVal.textContent = "Gentle Breeze";
        else if (val > 1.5 && val <= 3.5) windSpeedVal.textContent = "Spring Wind";
        else if (val > 3.5) windSpeedVal.textContent = "Gale Blast";
        else if (val < 0 && val >= -1.5) windSpeedVal.textContent = "Reverse Breeze";
        else if (val < -1.5 && val >= -3.5) windSpeedVal.textContent = "Reverse Wind";
        else if (val < -3.5) windSpeedVal.textContent = "Reverse Gale";
    });

    // Animation Loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const enableMouseWind = mouseWindInput.checked;
        
        petals.forEach(petal => {
            petal.update(globalWind, mousePos, enableMouseWind);
            petal.draw();
        });
        
        requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);

    // --- BURST BLOSSOM EFFECT ---
    function triggerBurst(x, y, count = 25) {
        for (let i = 0; i < count; i++) {
            const petal = new Petal(true, x, y);
            petals.push(petal);
            
            // Auto remove burst petals after 3 seconds so we don't clog up performance
            setTimeout(() => {
                const idx = petals.indexOf(petal);
                if (idx > -1) petals.splice(idx, 1);
            }, 3000);
        }
    }

    // Click anywhere burst
    window.addEventListener('click', (e) => {
        // Exclude inputs, buttons, and links from trigger click to avoid interference
        if (e.target.tagName !== 'BUTTON' && 
            e.target.tagName !== 'INPUT' && 
            e.target.tagName !== 'A' && 
            !e.target.closest('button') && 
            !e.target.closest('.control-panel')) {
            triggerBurst(e.clientX, e.clientY, 8);
        }
    });

    // FAB Button specific burst
    const fab = document.getElementById('fab-sakura');
    if (fab) {
        fab.addEventListener('click', (e) => {
            e.stopPropagation();
            const rect = fab.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            triggerBurst(x, y, 40);
        });
    }


    // --- MODAL VIEWER SYSTEM ---
    const modal = document.getElementById('asset-modal');
    const viewAssetBtn = document.getElementById('btn-view-asset');
    const imageWrapper = document.querySelector('.image-wrapper');
    const closeModal = document.querySelector('.close-modal');

    function openModal() {
        modal.classList.add('show');
    }

    function closeModalWindow() {
        modal.classList.remove('show');
    }

    if (viewAssetBtn) viewAssetBtn.addEventListener('click', openModal);
    if (imageWrapper) imageWrapper.addEventListener('click', openModal);
    if (closeModal) closeModal.addEventListener('click', closeModalWindow);
    
    // Close modal on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModalWindow();
        }
    });

    // ESC key close modal
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('show')) {
            closeModalWindow();
        }
    });
});
