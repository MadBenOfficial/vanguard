export function SkeletonLine({ w = '100%', h = 14 }: { w?: string | number; h?: number }) {
  return <div className="skeleton" style={{ width: w, height: h }} aria-hidden="true" />;
}

export function SkeletonDeck() {
  return (
    <div
      aria-hidden="true"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: 16,
      }}
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="panel"
          style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <SkeletonLine w="50%" h={12} />
          <SkeletonLine w="80%" h={20} />
          <SkeletonLine w="100%" h={64} />
          <div style={{ display: 'flex', gap: 8 }}>
            <SkeletonLine w="100%" h={40} />
            <SkeletonLine w="100%" h={40} />
            <SkeletonLine w="100%" h={40} />
            <SkeletonLine w="100%" h={40} />
          </div>
        </div>
      ))}
    </div>
  );
}
