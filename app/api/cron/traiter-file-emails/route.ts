import { NextResponse } from "next/server";
import { traiterFileEmails } from "@/lib/jobs/email";
import { traiterWebhooks } from "@/lib/webhooks/file";

export async function GET(request: Request) {
  const secretAttendu = process.env.CRON_SECRET_EMAILS;
  const secretRecu = request.headers.get("x-cron-secret");

  if (!secretAttendu || secretRecu !== secretAttendu) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  // Appelée chaque minute, cette tâche vide aussi la file des webhooks. Une
  // file en panne ne doit pas retenir l'autre.
  const [emails, webhooks] = await Promise.allSettled([traiterFileEmails(), traiterWebhooks()]);
  for (const r of [emails, webhooks]) {
    if (r.status === "rejected") console.error("[cron] file en échec :", r.reason);
  }
  const lire = <T>(r: PromiseSettledResult<T>) => (r.status === "fulfilled" ? r.value : null);
  return NextResponse.json(
    { emails: lire(emails), webhooks: lire(webhooks) },
    { status: emails.status === "rejected" || webhooks.status === "rejected" ? 500 : 200 }
  );
}
