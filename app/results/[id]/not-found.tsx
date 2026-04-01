import Link from "next/link";

export default function PlanNotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-bold">Plan not found</h1>
      <p className="mt-3 text-zinc-300">
        We could not load your plan. You can create a new one in a few steps.
      </p>
      <Link
        href="/onboarding"
        className="mt-6 rounded-xl bg-green-500 px-5 py-3 font-semibold text-black"
      >
        Create New Plan
      </Link>
    </main>
  );
}
