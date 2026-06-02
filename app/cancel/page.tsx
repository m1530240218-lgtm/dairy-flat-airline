import CancelClient from "./cancel-client";

type PageProps = {
  searchParams?: Promise<{ reference?: string }>;
};

export default async function CancelPage({ searchParams }: PageProps) {
  const params = searchParams ? await searchParams : {};
  return <CancelClient initialReference={params.reference || ""} />;
}
