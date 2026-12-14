'use strict';
// General gear math, independent of the shop's rental fleet.
const front = document.querySelector('#front');
const rear = document.querySelector('#rear');
const wheel = document.querySelector('#wheel');
const cadence = document.querySelector('#cadence');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const presetValues = { easy: [34, 28, 2100, 70], quick: [50, 11, 2100, 90], reset: [42, 17, 2100, 90] };
const presets = [...document.querySelectorAll('[data-preset]')];

function calculateGear(frontTeeth, rearTeeth, circumferenceMM, rpm) {
  const ratio = frontTeeth / rearTeeth;
  const rollout = circumferenceMM / 1000 * ratio;
  return { ratio, rollout, mph: rollout * rpm * 60 / 1609.344 };
}

function gearOutline(cx, cy, pitchRadius, teeth) {
  // Each tooth is centered on the pitch circle. The chain follows that circle.
  const points = [];
  for (let tooth = 0; tooth < teeth; tooth++) {
    for (const [phase, delta] of [[0, -3], [.2, -3], [.35, 3], [.65, 3], [.8, -3]]) {
      const angle = (tooth + phase) / teeth * Math.PI * 2;
      points.push(`${cx + Math.cos(angle) * (pitchRadius + delta)},${cy + Math.sin(angle) * (pitchRadius + delta)}`);
    }
  }
  return `M${points.join('L')}Z`;
}

function drawDrivetrain(frontTeeth, rearTeeth) {
  // Equal tooth pitch on both wheels; externally tangent chain runs.
  const radiusFront = frontTeeth * 2.25;
  const radiusRear = rearTeeth * 2.25;
  const x1 = 170, x2 = 475, y = 153;
  const tangentAngle = Math.acos((radiusFront - radiusRear) / (x2 - x1));
  const dx = Math.cos(tangentAngle), dy = Math.sin(tangentAngle);
  const a = [x1 + radiusFront * dx, y - radiusFront * dy];
  const b = [x2 + radiusRear * dx, y - radiusRear * dy];
  const c = [b[0], y + radiusRear * dy];
  const d = [a[0], y + radiusFront * dy];
  const chainPath = `M${a}L${b}A${radiusRear} ${radiusRear} 0 0 1 ${c}L${d}A${radiusFront} ${radiusFront} 0 1 1 ${a}Z`;
  document.querySelectorAll('.chain-lines path').forEach(path => path.setAttribute('d', chainPath));
  const frontGear = document.querySelector('#front-gear');
  const rearGear = document.querySelector('#rear-gear');
  frontGear.innerHTML = `<path d="${gearOutline(x1,y,radiusFront,frontTeeth)}" fill="currentColor"/><circle cx="${x1}" cy="${y}" r="${radiusFront*.72}" fill="#193f30"/><circle cx="${x1}" cy="${y}" r="${radiusFront*.52}" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="${x1}" cy="${y}" r="12" fill="currentColor"/><path d="M${x1} ${y}L${x1+50} ${y+57}" stroke="currentColor" stroke-width="12" stroke-linecap="round"/><path d="M${x1+35} ${y+62}H${x1+67}" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>`;
  rearGear.innerHTML = `<path d="${gearOutline(x2,y,radiusRear,rearTeeth)}" fill="currentColor"/><circle cx="${x2}" cy="${y}" r="${radiusRear*.65}" fill="#193f30"/><circle cx="${x2}" cy="${y}" r="8" fill="currentColor"/>`;
  frontGear.style.transformOrigin = `${x1}px ${y}px`;
  rearGear.style.transformOrigin = `${x2}px ${y}px`;
  rearGear.style.setProperty('--cog-turn', `${45 * frontTeeth / rearTeeth}deg`);
}

let animationTimer;
function updateGear(animate = true) {
  const values = [Number(front.value), Number(rear.value), Number(wheel.value), Number(cadence.value)];
  const result = calculateGear(...values);
  document.querySelector('#speed-result').textContent = result.mph.toFixed(1);
  document.querySelector('#ratio-result').textContent = `${result.ratio.toFixed(2)}:1`;
  document.querySelector('#rollout-result').textContent = `${result.rollout.toFixed(2)} m`;
  document.querySelector('#cadence-value').textContent = cadence.value;
  document.querySelector('#front-label').textContent = `${front.value} teeth`;
  document.querySelector('#rear-label').textContent = `${rear.value} teeth`;
  cadence.setAttribute('aria-valuetext', `${cadence.value} revolutions per minute`);
  presets.forEach(button => button.setAttribute('aria-pressed', String(presetValues[button.dataset.preset].every((n,i) => n === values[i]))));
  drawDrivetrain(values[0], values[1]);
  if (animate && !reducedMotion.matches) {
    const f = document.querySelector('#front-gear'), r = document.querySelector('#rear-gear');
    clearTimeout(animationTimer);
    f.classList.remove('turn-front'); r.classList.remove('turn-rear');
    void f.getBoundingClientRect();
    f.classList.add('turn-front'); r.classList.add('turn-rear');
    animationTimer = setTimeout(() => { f.classList.remove('turn-front'); r.classList.remove('turn-rear'); }, 700);
  }
}

[front, rear, wheel, cadence].forEach(input => input.addEventListener('input', () => updateGear()));
presets.forEach(button => button.addEventListener('click', () => {
  [front, rear, wheel, cadence].forEach((input, index) => { input.value = presetValues[button.dataset.preset][index]; });
  updateGear();
}));
document.querySelector('.live-controls').hidden = false;
updateGear(false);

// One restrained scroll moment brings the trail photograph into view.
// Content is visible by default, including when JavaScript is disabled.
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const bridge = document.querySelector('.bridge-figure');
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      bridge.animate([{ transform: 'translateY(18px)', opacity: .75 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,.7,.3,1)' });
      observer.disconnect();
    }
  }, { threshold: .15 });
  observer.observe(bridge);
}
