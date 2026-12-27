const paths = {
  up: "M12 19V5m-7 7 7-7 7 7",
  down: "M12 5v14m-7-7 7 7 7-7",
  left: "M19 12H5m7-7-7 7 7 7",
  right: "M5 12h14m-7-7 7 7-7 7",
  "up-right": "M7 17 17 7M7 7h10v10",
} as const;

export function ActionArrow({ direction = "up-right" }: { direction?: keyof typeof paths }) {
  return (
    <svg className="action-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[direction]} />
    </svg>
  );
}
