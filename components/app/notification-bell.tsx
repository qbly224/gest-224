"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useTranslations } from "next-intl";
import type { NotificationItem } from "@/lib/notifications";

export function NotificationBell({ notifications }: { notifications: NotificationItem[] }) {
  const t = useTranslations("app.notifications");
  const [ouvert, setOuvert] = useState(false);
  const nbUrgentes = notifications.filter((n) => n.urgente).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOuvert((v) => !v)}
        aria-expanded={ouvert}
        aria-label={t("titre")}
        className="relative rounded-sm p-1.5 text-encre hover:bg-encre/10"
      >
        <Bell size={20} />
        {notifications.length > 0 && (
          <span
            className={`absolute right-1 top-1 h-2 w-2 rounded-full ${
              nbUrgentes > 0 ? "bg-red-600" : "bg-accentPersonnel"
            }`}
            aria-hidden="true"
          />
        )}
      </button>

      {ouvert && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOuvert(false)} aria-hidden="true" />
          <div className="absolute right-0 top-full z-40 mt-1 w-72 max-h-[70vh] overflow-y-auto rounded-sm border border-encre/20 bg-surface shadow-xl sm:w-80">
            <p className="border-b border-encre/15 px-3 py-2 font-sans text-xs font-medium uppercase tracking-wide text-encre/60">
              {t("titre")}
            </p>
            {notifications.length === 0 ? (
              <p className="px-3 py-6 text-center font-sans text-sm text-encre/50">{t("aucune")}</p>
            ) : (
              <ul className="divide-y divide-encre/10">
                {notifications.map((n) => (
                  <li key={n.id}>
                    <Link
                      href={n.href}
                      onClick={() => setOuvert(false)}
                      className="flex items-start gap-2 px-3 py-2.5 font-sans text-sm text-encre hover:bg-encre/5"
                    >
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                          n.urgente ? "bg-red-600" : "bg-accentPersonnel"
                        }`}
                        aria-hidden="true"
                      />
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
