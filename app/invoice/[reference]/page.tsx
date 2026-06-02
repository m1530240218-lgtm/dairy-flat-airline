import InvoiceClient from "./invoice-client";

type PageProps = {
  params: Promise<{ reference: string }>;
};

export default async function InvoicePage({ params }: PageProps) {
  const { reference } = await params;
  return <InvoiceClient reference={reference} />;
}
