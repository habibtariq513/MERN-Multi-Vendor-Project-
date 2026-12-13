import React from "react";

const Loader = () => {
  return (
    <main
      className="flex min-h-screen w-full items-center justify-center bg-slate-50 px-6"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-[3px] border-indigo-100"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-r-violet-500 border-t-indigo-600 motion-reduce:animate-none"
          />
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200">
            <svg
              aria-hidden="true"
              className="h-7 w-7"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 8h14l1 12H4L5 8Z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 9V6a3 3 0 0 1 6 0v3"
              />
            </svg>
          </div>
        </div>
        <p className="mt-6 text-sm font-semibold tracking-wide text-slate-700">
          Loading your store
        </p>
        <div aria-hidden="true" className="mt-3 flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.3s] motion-reduce:animate-none" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.15s] motion-reduce:animate-none" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 motion-reduce:animate-none" />
        </div>
      </div>
    </main>
  );
};

export default Loader;
