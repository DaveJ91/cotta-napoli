export function FlameIcon({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M16.6 2.5c.6 3.6-.6 5.6-2.4 7.6-1.9 2.1-4.4 4.2-4.4 8.3 0 5.3 3.6 9.1 8.2 9.1s8.2-3.6 8.2-8.6c0-3.6-1.8-6.1-3.7-8.3-.3 1.9-1.1 3.2-2.4 4.1.6-4.4-.6-8.6-3.5-12.2Z"
        fill="#C8452D"
      />
      <path
        d="M17.4 14.2c.3 2-.4 3.2-1.4 4.3-.9 1-1.8 2-1.8 3.6 0 2.3 1.6 3.9 3.6 3.9s3.6-1.6 3.6-3.8c0-1.7-.9-2.9-1.8-3.9-.2.9-.6 1.5-1.2 1.9.3-2-.1-4-1-6Z"
        fill="#F2B544"
      />
      <path d="M6.5 28.6h19" stroke="#8A3B22" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
