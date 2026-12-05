export const triggerFlyToCart = (sourceEl) => {
  if (typeof window === 'undefined' || !sourceEl) return;

  const targetEl = document.getElementById('navbar-cart-target');
  if (!targetEl) return;

  const startRect = sourceEl.getBoundingClientRect();
  const endRect = targetEl.getBoundingClientRect();
  if (endRect.width === 0 && endRect.height === 0) return;

  const startX = startRect.left + Math.min(24, startRect.width / 2);
  const startY = startRect.top + startRect.height / 2;
  const endX = endRect.left + endRect.width / 2;
  const endY = endRect.top + endRect.height / 2;

  const flyer = document.createElement('div');
  flyer.setAttribute('aria-hidden', 'true');
  Object.assign(flyer.style, {
    position: 'fixed',
    left: '0px',
    top: '0px',
    width: '34px',
    height: '34px',
    marginLeft: '-17px',
    marginTop: '-17px',
    borderRadius: '9999px',
    backgroundColor: '#d70018',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 20px rgba(215, 0, 24, 0.45)',
    pointerEvents: 'none',
    zIndex: '9999',
  });

  // SVG icon túi giỏ hàng giống hệt icon trên nút
  flyer.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/>
      <path d="M3 6h18"/>
      <path d="M16 10a4 4 0 0 1-8 0"/>
    </svg>
  `;

  document.body.appendChild(flyer);

  // Điểm uốn giữa đường tạo quỹ đạo cong tự nhiên
  const midX = startX + (endX - startX) * 0.55;
  const midY = Math.min(startY, endY) - 70;

  const anim = flyer.animate(
    [
      { transform: `translate(${startX}px, ${startY}px) scale(1)`, opacity: 1, offset: 0 },
      { transform: `translate(${midX}px, ${midY}px) scale(1.08)`, opacity: 0.95, offset: 0.5 },
      { transform: `translate(${endX}px, ${endY}px) scale(0.45)`, opacity: 0.25, offset: 1 },
    ],
    {
      duration: 680,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    }
  );

  anim.onfinish = () => {
    flyer.remove();
    targetEl.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.24)' },
        { transform: 'scale(0.94)' },
        { transform: 'scale(1)' },
      ],
      { duration: 320, easing: 'ease-out' }
    );
  };
};
