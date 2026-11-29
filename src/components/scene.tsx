/** Bakgrunden: färgljus och en handbollsplan (40 × 20 m) i perspektiv som ett golv. */
function CourtSide({ mirror }: { mirror?: boolean }) {
  const X = (x: number) => (mirror ? 40 - x : x);
  const s = mirror ? 0 : 1;
  const six = `M${X(0)},2.5 A6,6 0 0 ${s} ${X(6)},8.5 L${X(6)},11.5 A6,6 0 0 ${s} ${X(0)},17.5`;
  const nine = `M${X(2.958)},0 A9,9 0 0 ${s} ${X(9)},8.5 L${X(9)},11.5 A9,9 0 0 ${s} ${X(2.958)},20`;
  return (
    <>
      <path d={six} />
      <path d={nine} strokeDasharray=".4 .35" />
      <line x1={X(7)} y1={9.5} x2={X(7)} y2={10.5} />
    </>
  );
}

export function Scene() {
  return (
    <div className="scene" aria-hidden>
      <div className="scene-glow scene-glow-1" />
      <div className="scene-glow scene-glow-2" />
      <div className="scene-glow scene-glow-3" />
      <svg className="scene-floor" viewBox="-1 -1 42 22" preserveAspectRatio="xMidYMid meet">
        <g stroke="#c6f432" strokeWidth=".09" fill="none">
          <rect x={0} y={0} width={40} height={20} />
          <line x1={20} y1={0} x2={20} y2={20} />
          <circle cx={20} cy={10} r={0.2} fill="#c6f432" />
          <CourtSide />
          <CourtSide mirror />
        </g>
      </svg>
    </div>
  );
}
