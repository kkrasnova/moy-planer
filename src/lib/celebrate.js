// Lightweight celebration confetti — no dependencies, no canvas.
// Spawns DOM particles that burst from a point (or an element's center)
// and animate with the Web Animations API. Respects prefers-reduced-motion.

const COLORS = ['#a78bfa', '#f472b6', '#fb923c', '#34d399', '#38bdf8', '#fbbf24']

function reducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Fire a confetti burst.
 * @param {HTMLElement|{x:number,y:number}} [origin] element or point to burst from. Defaults to screen center.
 * @param {object} [opts]
 * @param {number} [opts.count=26] number of particles
 * @param {number} [opts.spread=1] velocity multiplier
 */
export function celebrate(origin, opts = {}) {
  if (reducedMotion()) return
  if (typeof document === 'undefined') return

  let x, y
  if (origin && origin.getBoundingClientRect) {
    const r = origin.getBoundingClientRect()
    x = r.left + r.width / 2
    y = r.top + r.height / 2
  } else if (origin && typeof origin.x === 'number') {
    x = origin.x; y = origin.y
  } else {
    x = window.innerWidth / 2; y = window.innerHeight / 3
  }

  const count = opts.count ?? 26
  const spread = opts.spread ?? 1

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div')
    const size = 6 + Math.random() * 7
    const round = Math.random() > 0.5
    Object.assign(p.style, {
      position: 'fixed',
      left: x + 'px',
      top: y + 'px',
      width: size + 'px',
      height: size + 'px',
      background: COLORS[i % COLORS.length],
      borderRadius: round ? '50%' : '2px',
      pointerEvents: 'none',
      zIndex: 9999,
      opacity: '1',
      willChange: 'transform, opacity',
    })
    document.body.appendChild(p)

    const angle = Math.random() * Math.PI * 2
    const velocity = (120 + Math.random() * 220) * spread
    const dx = Math.cos(angle) * velocity
    const dy = Math.sin(angle) * velocity - 120 // slight upward bias
    const rot = (Math.random() * 720 - 360)
    const dur = 750 + Math.random() * 650

    const anim = p.animate(
      [
        { transform: 'translate(-50%,-50%) rotate(0deg) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 340}px)) rotate(${rot}deg) scale(0.4)`, opacity: 0 },
      ],
      { duration: dur, easing: 'cubic-bezier(.2,.7,.3,1)' }
    )
    anim.onfinish = () => p.remove()
    anim.oncancel = () => p.remove()
  }
}

/**
 * A tiny satisfying "pop" — briefly scales an element.
 * @param {HTMLElement} el
 */
export function pop(el) {
  if (!el || reducedMotion()) return
  el.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.28)' },
      { transform: 'scale(1)' },
    ],
    { duration: 380, easing: 'cubic-bezier(.34,1.56,.64,1)' }
  )
}
