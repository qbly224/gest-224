import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { trouverPartage } from "@/lib/coffre/partage";
import { entetesFichier } from "@/lib/coffre/fichiers";

// Accès sans compte : le jeton du lien est la seule autorisation.
export async function GET(request: Request, { params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  const trouve = await trouverPartage(jeton);
  if (!trouve) {
    return new NextResponse("Ce lien n'est plus valable.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  await prisma.partageDocument.update({
    where: { id: trouve.partage.id },
    data: { consultations: { increment: 1 }, dernierAccesAt: new Date() },
  });

  return new NextResponse(new Uint8Array(trouve.document.contenu), {
    headers: {
      ...entetesFichier(trouve.document, new URL(request.url).searchParams.get("telecharger") === "1"),
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
