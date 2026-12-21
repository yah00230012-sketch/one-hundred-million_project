export default function ProgressBar({ percent }: { percent: number }) {
  return (
    <div
      className="h-4 w-full overflow-hidden rounded-full bg-gray-200"
      role="progressbar"
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-blue-600 transition-all"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
