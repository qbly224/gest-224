import "server-only";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Les automatisations envoient des emails : réservées au propriétaire. */
export async function exigerProprietaire() {
  const session = await requireSession();
  if (session.role !== "owner") {
    redirect("/tableau-de-bord");
  }
  const { typeCompte } = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { typeCompte: true },
  });
  return { ...session, typeCompte };
}
