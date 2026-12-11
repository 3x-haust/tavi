export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <path
        fill="var(--mark)"
        d="M43.9 24.3h2.3a4.3 4.3 0 0 1 4.3 4.3v30.9c0 4 2.5 6.8 6.5 6.8h2.3a4.55 4.55 0 0 1 0 9.1h-5.8c-8.5 0-13.9-5.9-13.9-15.4V28.6a4.3 4.3 0 0 1 4.3-4.3z"
      />
      <path fill="var(--mark-bar)" d="M50.5 37.2h11.2a4.35 4.35 0 0 1 0 8.7H50.5z" />
    </svg>
  );
}
