export function Footer() {
  return (
    <footer className="mt-20 border-t border-stone-200 dark:border-stone-800">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between dark:text-stone-400">
        <p>
          Dibuat dengan ❤️ untuk UMKM Indonesia oleh{" "}
          <a
            href="https://github.com/username-kamu"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-stone-700 underline-offset-4 hover:underline dark:text-stone-200"
          >
            Bie
          </a>
          .
        </p>
        <nav aria-label="Tautan footer" className="flex items-center gap-4">
          <a
            href="https://github.com/username-kamu/captionku"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-stone-800 dark:hover:text-stone-200"
          >
            <GitHubIcon />
            GitHub
          </a>
          <span aria-hidden="true">·</span>
          <span>© {new Date().getFullYear()} CaptionKu</span>
        </nav>
      </div>
    </footer>
  );
}

function GitHubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12v3.14c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5z" />
    </svg>
  );
}
