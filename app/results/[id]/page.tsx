import { notFound } from "next/navigation";
import ResultsView from "@/components/results-view";
import { SavedUser } from "@/types/fitness";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ResultsPage({ params }: PageProps) {
  const { id } = await params;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const response = await fetch(`${baseUrl}/api/users/${id}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    notFound();
  }

  const data = (await response.json()) as SavedUser;

  return <ResultsView plan={data} />;
}
