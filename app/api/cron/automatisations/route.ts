import { NextResponse } from "next/server";
import { executerAutomatisations } from "@/lib/automatisations/executer";

export async function GET(request: Request) {
  const secretAttendu = process.env.CRON_SECRET_AUTOMATISATIONS;
  const secretRecu = request.headers.get("x-cron-secret");

  if (!secretAttendu || secretRecu !== secretAttendu) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const resultat = await executerAutomatisations();
  return NextResponse.json(resultat);
}
