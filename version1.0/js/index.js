let canvas = document.getElementById('canvas1');
let ctx = canvas.getContext('2d');
let gradient, effect;

function buildStyles() {
  gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, 'gray');
  gradient.addColorStop(0.5, 'magenta');
  gradient.addColorStop(1, 'blue');
  ctx.fillStyle = gradient;
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 1;
}

class Particle {
  constructor(effect) {
    this.effect = effect;
    this.radius = Math.random() * 7 + 5;
    this.x = this.radius + Math.random() * (this.effect.width - this.radius * 2);
    this.y = this.radius + Math.random() * (this.effect.height - this.radius * 2);
    this.vx = Math.random() * 0.8 - 0.4;
    this.vy = Math.random() * 0.8 - 0.4;
  }
  draw(context) {
    context.beginPath();
    context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    context.fill();
  }
  update() {
    this.x += this.vx;
    if (this.x > this.effect.width - this.radius || this.x < this.radius) this.vx *= -1;
    this.y += this.vy;
    if (this.y > this.effect.height - this.radius || this.y < this.radius) this.vy *= -1;
  }
}

class Effect {
  constructor(canvas) {
    this.canvas = canvas;
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.particles = [];
    this.numberOfParticles = 400;
    this.createParticles();
  }
  createParticles() {
    for (let i = 0; i < this.numberOfParticles; i++)
      this.particles.push(new Particle(this));
  }
  handleParticles(context) {
    this.connectParticles(context);
    this.particles.forEach(particle => {
      particle.draw(context);
      particle.update();
    });
  }
  connectParticles(context) {
    const maxDistance = 100;
    for (let a = 0; a < this.particles.length; a++) {
      for (let b = a; b < this.particles.length; b++) {
        const dx = this.particles[a].x - this.particles[b].x;
        const dy = this.particles[b].y - this.particles[a].y;
        const distance = Math.hypot(dx, dy);
        if (distance < maxDistance) {
          context.save();
          context.globalAlpha = 1 - distance / maxDistance;
          context.beginPath();
          context.moveTo(this.particles[a].x, this.particles[a].y);
          context.lineTo(this.particles[b].x, this.particles[b].y);
          context.stroke();
          context.restore();
        }
      }
    }
  }
}

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  buildStyles();              // rebuild gradient/strokeStyle/lineWidth for new size
  effect = new Effect(canvas); // pass the canvas element, not width/height
}
resizeCanvas(); // initial setup — replaces the old manual width/height + buildStyles() + effect creation

const fps = 60;
const frameInterval = 1000 / fps;
let then = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const elapsed = now - then;
  if (elapsed < frameInterval) return;
  then = now - (elapsed % frameInterval);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  effect.handleParticles(ctx);
}
requestAnimationFrame(animate); // ✅ actually start the loop

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(resizeCanvas, 150);
});
