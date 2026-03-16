export default function Background() {
  return (
    <>
      {/* Radial gradients */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
        background: `
          radial-gradient(ellipse 80% 50% at 20% 20%, rgba(124,58,237,0.08) 0%, transparent 60%),
          radial-gradient(ellipse 60% 40% at 80% 80%, rgba(217,70,239,0.06) 0%, transparent 60%),
          radial-gradient(ellipse 40% 30% at 60% 10%, rgba(6,182,212,0.04) 0%, transparent 50%)
        `
      }} />

      {/* Grid */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
        backgroundImage: `
          linear-gradient(rgba(124,58,237,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(124,58,237,0.04) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
        maskImage: 'radial-gradient(ellipse at center, black 0%, transparent 80%)'
      }} />

      {/* Floating orbs */}
      {[
        { top: '15%', left: '8%',  size: 200, color: 'rgba(124,58,237,0.06)',  delay: '0s' },
        { top: '60%', right: '10%', size: 280, color: 'rgba(217,70,239,0.05)', delay: '-2s' },
        { top: '30%', right: '25%', size: 150, color: 'rgba(6,182,212,0.04)',  delay: '-4s' },
      ].map((orb, i) => (
        <div key={i} style={{
          position: 'fixed', zIndex: 0, pointerEvents: 'none', borderRadius: '50%',
          width: orb.size, height: orb.size,
          top: orb.top, left: orb.left, right: orb.right,
          background: `radial-gradient(circle, ${orb.color}, transparent 70%)`,
          animation: `float 8s ease-in-out infinite`,
          animationDelay: orb.delay,
          filter: 'blur(40px)'
        }} />
      ))}
    </>
  );
}
