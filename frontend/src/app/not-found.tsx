import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-16">
      <h1 className="text-3xl font-semibold text-white">Page not found</h1>
      <p className="mt-3 text-slate-300">The page you requested does not exist.</p>
      <Link
        href="/"
        className="mt-6 inline-flex w-fit rounded-full bg-cyan-500 px-6 py-3 text-sm font-medium text-slate-950"
      >
        Back to home
      </Link>
    </div>
  );
}
