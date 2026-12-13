"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function Toast() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const param = searchParams.get("toast");
    if (!param) return;
    setMessage(param);

    const params = new URLSearchParams(searchParams.toString());
    params.delete("toast");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });

    const timer = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  if (!message) return null;

  return (
    // pointer-events-none : un simple avis de confirmation, jamais interactif
    // (pas de bouton "fermer") - il ne doit donc jamais pouvoir bloquer un
    // clic sur ce qu'il recouvre visuellement (ex. bouton "Enregistrer" en
    // bas d'un formulaire court). Placé en haut plutôt qu'en bas de l'écran
    // pour la même raison : la plupart des actions (soumettre, supprimer...)
    // se trouvent en bas de page.
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 top-4 z-50 mx-auto max-w-sm rounded-sm bg-encre px-4 py-3 text-center font-sans text-sm text-ivoire shadow-lg sm:inset-x-auto sm:right-6 sm:mx-0 sm:text-left"
    >
      {message}
    </div>
  );
}
