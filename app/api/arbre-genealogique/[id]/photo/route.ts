import { NextResponse } from "next/server";
import { obtenirSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await obtenirSession();
  if (!session) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const { id } = await params;
  const personne = await prisma.personneArbre.findFirst({
    where: { id, tenantId: session.tenantId },
    select: { photoTypeMime: true, photoContenu: true },
  });
  if (!personne || !personne.photoContenu || !personne.photoTypeMime) {
    return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(personne.photoContenu), {
    headers: {
      "Content-Type": personne.photoTypeMime,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
