import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/app/app-shell";
import { obtenirNotifications } from "@/lib/notifications";
import { espacesDeLIdentite } from "@/lib/identite";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession({ comptable: true });
  const [tenant, utilisateur] = await Promise.all([
    prisma.tenant.findUniqueOrThrow({
      where: { id: session.tenantId },
      select: { raisonSociale: true, typeCompte: true, profil: true },
    }),
    prisma.user.findUniqueOrThrow({
      where: { id: session.userId },
      select: { estAdminPlateforme: true },
    }),
  ]);

  // Sert au changeur d'espace de la barre latérale (cf. lib/identite.ts).
  const autresEspaces = await espacesDeLIdentite(session.userId);

  const notifications = await obtenirNotifications(session, tenant.typeCompte, utilisateur.estAdminPlateforme);

  return (
    <AppShell
      raisonSociale={tenant.raisonSociale}
      typeCompte={tenant.typeCompte}
      profil={tenant.profil}
      role={session.role}
      estAdminPlateforme={utilisateur.estAdminPlateforme}
      espaceActuelUserId={session.userId}
      espaces={autresEspaces.map((u) => ({
        userId: u.id,
        tenantId: u.tenantId,
        raisonSociale: u.tenant.raisonSociale,
        typeCompte: u.tenant.typeCompte,
      }))}
      notifications={notifications}
    >
      {children}
    </AppShell>
  );
}
