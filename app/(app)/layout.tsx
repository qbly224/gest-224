import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/app/app-shell";
import { obtenirNotifications } from "@/lib/notifications";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  const [tenant, utilisateur] = await Promise.all([
    prisma.tenant.findUniqueOrThrow({
      where: { id: session.tenantId },
      select: { raisonSociale: true, typeCompte: true },
    }),
    prisma.user.findUniqueOrThrow({
      where: { id: session.userId },
      select: { estAdminPlateforme: true, email: true },
    }),
  ]);

  // Autres espaces accessibles avec la même identité (cf. lib/actions/auth.ts,
  // signIn/signUp - un même email peut être rattaché à plusieurs tenants) :
  // sert au changeur d'espace de la barre latérale, pour basculer sans se
  // reconnecter et pour savoir quels types de compte proposer en création
  // rapide.
  const autresEspaces = await prisma.user.findMany({
    where: { email: utilisateur.email, actif: true, tenant: { actif: true } },
    select: {
      id: true,
      tenantId: true,
      tenant: { select: { raisonSociale: true, typeCompte: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  const notifications = await obtenirNotifications(session, tenant.typeCompte);

  return (
    <AppShell
      raisonSociale={tenant.raisonSociale}
      typeCompte={tenant.typeCompte}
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
