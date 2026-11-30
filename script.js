const canvas = document.getElementById('drawingCanvas');
const ctx = canvas.getContext('2d');
const statusBar = document.getElementById('statusBar');

const xm = canvas.width;
const ym = canvas.height;
const xc = xm / 2;   // центр X (400)
const yc = ym / 2;   // центр Y (250)
const koef = 50;     // одиничний відрізок (50 px)

let figures = [];
let animationId = null;
let isAnimating = false;
let draggedFigure = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

/* Початковий набір геометричних фігур (у координатах відносно центру xc, yc) */
function createInitialFigures() {
  return [
    {
      id: 'triangle1',
      name: 'Фіолетовий трикутник',
      type: 'triangle',
      x: xc + 2 * koef,
      y: yc - 1 * koef,
      angle: 0,
      scale: 1,
      vx: 1.4,
      vy: -0.9,
      vAngle: 0.025,
      animated: true,
      fill: '#ff00ff',
      stroke: 'green',
      lineWidth: 3
    },
    {
      id: 'triangle2',
      name: 'Повернутий жовтий трикутник',
      type: 'triangle',
      x: xc + 2 * koef,
      y: yc + 2 * koef,
      angle: Math.PI / 3,
      scale: 1,
      vx: -1.1,
      vy: 1.2,
      vAngle: -0.03,
      animated: true,
      fill: '#ffff00',
      stroke: 'green',
      lineWidth: 3
    },
    {
      id: 'circle1',
      name: 'Коло',
      type: 'circle',
      x: xc - 3 * koef,
      y: yc - 2 * koef,
      radius: 1 * koef,
      angle: 0,
      scale: 1,
      vx: 1.0,
      vy: 1.1,
      vAngle: 0,
      animated: true,
      fill: 'rgba(255, 0, 255, 0.75)',
      stroke: 'green',
      lineWidth: 3
    },
    {
      id: 'rect1',
      name: 'Повернутий прямокутник',
      type: 'rect',
      x: xc - 3 * koef,
      y: yc - 3 * koef,
      w: 3 * koef,
      h: 1 * koef,
      angle: Math.PI / 5,
      scale: 1,
      vx: 0,
      vy: 0,
      vAngle: 0.02,
      animated: true,
      fill: 'rgba(255, 255, 0, 0.55)',
      stroke: 'green',
      lineWidth: 2
    },
    {
      id: 'diamond1',
      name: 'Градієнтний ромб',
      type: 'diamond',
      x: xc - 4 * koef,
      y: yc + 1.5 * koef,
      angle: 0,
      scale: 1,
      vx: 1.5,
      vy: -1.0,
      vAngle: 0.015,
      animated: true,
      gradient: true,
      stroke: 'orange',
      lineWidth: 2
    },
    {
      id: 'ellipse1',
      name: 'Еліпс',
      type: 'ellipse',
      x: xc + 5 * koef,
      y: yc - 3 * koef,
      rx: 1.1 * koef,
      ry: 0.6 * koef,
      angle: -Math.PI / 6,
      scale: 1,
      vx: -0.8,
      vy: 0.8,
      vAngle: -0.02,
      animated: false,
      fill: 'rgba(47, 111, 237, 0.45)',
      stroke: '#2f6fed',
      lineWidth: 2
    }
  ];
}

/* Малювання координатних осей X та Y зі стрілками та поділками */
function drawAxes() {
  ctx.save();
  ctx.strokeStyle = '#1f2430';
  ctx.lineWidth = 2;
  ctx.beginPath();

  // Вісь X та стрілка
  ctx.moveTo(10, yc);
  ctx.lineTo(xm - 10, yc);
  ctx.lineTo(xm - 18, yc - 5);
  ctx.moveTo(xm - 10, yc);
  ctx.lineTo(xm - 18, yc + 5);

  // Вісь Y та стрілка
  ctx.moveTo(xc, ym - 10);
  ctx.lineTo(xc, 10);
  ctx.lineTo(xc - 5, 18);
  ctx.moveTo(xc, 10);
  ctx.lineTo(xc + 5, 18);

  // Поділки на осі X
  const nx = Math.floor(xc / koef);
  for (let i = 1; i < nx; i++) {
    ctx.moveTo(xc + i * koef, yc - 5);
    ctx.lineTo(xc + i * koef, yc + 5);
    ctx.moveTo(xc - i * koef, yc - 5);
    ctx.lineTo(xc - i * koef, yc + 5);
  }

  // Поділки на осі Y
  const ny = Math.floor(yc / koef);
  for (let i = 1; i < ny; i++) {
    ctx.moveTo(xc - 5, yc + i * koef);
    ctx.lineTo(xc + 5, yc + i * koef);
    ctx.moveTo(xc - 5, yc - i * koef);
    ctx.lineTo(xc + 5, yc - i * koef);
  }

  ctx.stroke();

  // Підписи осей
  ctx.fillStyle = '#1f2430';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('X', xm - 24, yc - 12);
  ctx.fillText('Y', xc + 12, 22);
  ctx.fillText('0', xc + 6, yc + 16);
  ctx.restore();
}

/* Малювання однієї фігури з урахуванням її трансформацій */
function drawFigure(fig) {
  ctx.save();
  ctx.translate(fig.x, fig.y);
  ctx.rotate(fig.angle);
  ctx.scale(fig.scale, fig.scale);

  ctx.lineWidth = fig.lineWidth || 2;
  ctx.strokeStyle = fig.stroke || '#000';
  ctx.beginPath();

  if (fig.type === 'triangle') {
    ctx.moveTo(0, 0);
    ctx.lineTo(2 * koef, 0);
    ctx.lineTo(1 * koef, -1 * koef);
    ctx.closePath();
  } else if (fig.type === 'circle') {
    ctx.arc(0, 0, fig.radius, 0, 2 * Math.PI);
  } else if (fig.type === 'rect') {
    ctx.rect(0, 0, fig.w, fig.h);
  } else if (fig.type === 'diamond') {
    ctx.moveTo(0, -koef);
    ctx.lineTo(koef, 0);
    ctx.lineTo(0, koef);
    ctx.lineTo(-koef, 0);
    ctx.closePath();
  } else if (fig.type === 'ellipse') {
    ctx.ellipse(0, 0, fig.rx, fig.ry, 0, 0, 2 * Math.PI);
  }

  if (fig.gradient) {
    const grad = ctx.createLinearGradient(-koef, -koef, koef, koef);
    grad.addColorStop(0, 'yellow');
    grad.addColorStop(1, 'blue');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = fig.fill;
  }

  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/* Повне перемалювання сцени */
function render() {
  ctx.clearRect(0, 0, xm, ym);
  drawAxes();
  figures.forEach(drawFigure);
}

/* Анімаційний цикл: переміщення + обертання + пульсація масштабу */
let tick = 0;
function animateStep() {
  tick += 0.05;
  figures.forEach((fig, index) => {
    if (!fig.animated || fig === draggedFigure) return;

    fig.x += fig.vx;
    fig.y += fig.vy;
    fig.angle += fig.vAngle;
    fig.scale = 1 + 0.15 * Math.sin(tick + index);

    // Відбиття від меж полотна
    const margin = 60;
    if (fig.x < margin || fig.x > xm - margin) fig.vx = -fig.vx;
    if (fig.y < margin || fig.y > ym - margin) fig.vy = -fig.vy;
  });

  render();
  if (isAnimating) {
    animationId = requestAnimationFrame(animateStep);
  }
}

/* Додавання градієнтного ромба (як у Add_Figure_Draw з методички) */
function addDiamondAt(x, y) {
  figures.push({
    id: 'diamond_' + Date.now(),
    name: 'Доданий градієнтний ромб',
    type: 'diamond',
    x,
    y,
    angle: 0,
    scale: 1,
    vx: (Math.random() - 0.5) * 3,
    vy: (Math.random() - 0.5) * 3,
    vAngle: 0.02,
    animated: true,
    gradient: true,
    stroke: 'orange',
    lineWidth: 2
  });
  render();
  statusBar.textContent = `Стан: додано ромб у точці (${Math.round(x)}, ${Math.round(y)}). Усього фігур: ${figures.length}.`;
}

/* Перевірка попадання курсора в окіл фігури для перетягування */
function findFigureAt(mx, my) {
  for (let i = figures.length - 1; i >= 0; i--) {
    const f = figures[i];
    const dx = mx - f.x;
    const dy = my - f.y;
    if (Math.hypot(dx, dy) <= 65) {
      return f;
    }
  }
  return null;
}

function getCanvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY
  };
}

/* Події миші на полотні */
canvas.addEventListener('mousedown', (e) => {
  const pos = getCanvasCoords(e);
  const hit = findFigureAt(pos.x, pos.y);

  if (hit) {
    draggedFigure = hit;
    dragOffsetX = pos.x - hit.x;
    dragOffsetY = pos.y - hit.y;
    statusBar.textContent = `Стан: перетягування фігури «${hit.name}»...`;
  } else {
    addDiamondAt(pos.x, pos.y);
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (!draggedFigure) return;
  const pos = getCanvasCoords(e);
  draggedFigure.x = pos.x - dragOffsetX;
  draggedFigure.y = pos.y - dragOffsetY;
  render();
});

window.addEventListener('mouseup', () => {
  if (draggedFigure) {
    statusBar.textContent = `Стан: фігуру «${draggedFigure.name}» переміщено в (${Math.round(draggedFigure.x)}, ${Math.round(draggedFigure.y)}).`;
    draggedFigure = null;
  }
});

/* Кнопки керування */
const btnAnimate = document.getElementById('btnAnimate');
btnAnimate.addEventListener('click', () => {
  isAnimating = !isAnimating;
  if (isAnimating) {
    btnAnimate.textContent = 'Зупинити анімацію';
    statusBar.textContent = 'Стан: триває анімація переміщення, обертання та масштабування фігур.';
    animateStep();
  } else {
    btnAnimate.textContent = 'Запустити анімацію (рух + обертання)';
    cancelAnimationFrame(animationId);
    statusBar.textContent = 'Стан: анімацію призупинено.';
  }
});

document.getElementById('btnTransform').addEventListener('click', () => {
  figures.forEach((fig, idx) => {
    if (fig.animated) {
      fig.angle += Math.PI / 6; // поворот на +30°
      fig.x += (idx % 2 === 0 ? 15 : -15);
      fig.y += (idx % 2 === 0 ? -10 : 10);
      fig.scale = fig.scale > 1.1 ? 0.9 : 1.15;
    }
  });
  render();
  statusBar.textContent = 'Стан: застосовано дискретну трансформацію (поворот +30°, зміщення та масштабування).';
});

document.getElementById('btnAddDiamond').addEventListener('click', () => {
  const rx = 100 + Math.random() * (xm - 200);
  const ry = 100 + Math.random() * (ym - 200);
  addDiamondAt(rx, ry);
});

document.getElementById('btnReset').addEventListener('click', () => {
  isAnimating = false;
  cancelAnimationFrame(animationId);
  btnAnimate.textContent = 'Запустити анімацію (рух + обертання)';
  figures = createInitialFigures();
  render();
  statusBar.textContent = 'Стан: положення та трансформації всіх фігур скинуто до початкових.';
});

/* Початковий запуск */
figures = createInitialFigures();
render();