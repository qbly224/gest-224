import { exigerCoffre } from "@/lib/coffre/acces";
import { FicheDocument } from "@/components/coffre/fiche";

export default async function DocumentsDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const acces = await exigerCoffre("organisation");
  return <FicheDocument acces={acces} documentId={id} />;
}
