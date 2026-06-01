import { useEffect, useRef } from 'react';

function drawHeart(ctx, x, y, size) {
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(x, y + topCurveHeight);
  // Left curve
  ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
  ctx.bezierCurveTo(x - size / 2, y + (size + topCurveHeight) / 2, x, y + (size + topCurveHeight) / 1.4, x, y + size);
  // Right curve
  ctx.bezierCurveTo(x, y + (size + topCurveHeight) / 1.4, x + size / 2, y + (size + topCurveHeight) / 2, x + size / 2, y + topCurveHeight);
  ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurveHeight);
  ctx.closePath();
}

export default function HeartParticles() {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let w = window.innerWidth;
    let h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    const colors = [
      'rgba(201,173,167,', // Rose quartz
      'rgba(212,175,55,',  // Gold
      'rgba(242,233,228,', // Champagne
      'rgba(180,130,130,', // Dusty rose
      'rgba(220,190,170,', // Warm blush
    ];

    function createParticle() {
      return {
        x: Math.random() * w,
        y: h + 20,
        size: Math.random() * 14 + 4,
        speedY: -(Math.random() * 2.5 + 0.8),
        speedX: (Math.random() - 0.5) * 1.2,
        opacity: Math.random() * 0.6 + 0.4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.04,
        decay: Math.random() * 0.002 + 0.001,
      };
    }

    // Seed initial particles
    for (let i = 0; i < 80; i++) {
      const p = createParticle();
      p.y = Math.random() * h;
      particlesRef.current.push(p);
    }

    function animate() {
      ctx.clearRect(0, 0, w, h);

      // Spawn new particles
      if (particlesRef.current.length < 200) {
        for (let i = 0; i < 3; i++) {
          particlesRef.current.push(createParticle());
        }
      }

      particlesRef.current.forEach((p, i) => {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.y * 0.01) * 0.3;
        p.rotation += p.rotSpeed;
        p.opacity -= p.decay;

        if (p.opacity <= 0 || p.y < -30) {
          particlesRef.current[i] = createParticle();
          return;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color + p.opacity + ')';
        ctx.shadowColor = p.color + '0.3)';
        ctx.shadowBlur = 15;
        drawHeart(ctx, 0, 0, p.size);
        ctx.fill();
        ctx.restore();
      });

      animRef.current = requestAnimationFrame(animate);
    }

    animate();

    const handleResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-10 pointer-events-none"
    />
  );
}