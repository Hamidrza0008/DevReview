"use client";

export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#06151C] text-[#F1F5F4] flex items-center justify-center p-6 font-sans antialiased">
        <div className="text-center max-w-md border border-[#183A47] bg-[#0B222C] rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold">Application Error</h2>
          <p className="text-sm text-[#9AB0B8]">
            A critical error occurred while rendering the application.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 bg-[#0D7A82] text-white text-sm font-bold rounded-xl cursor-pointer"
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
