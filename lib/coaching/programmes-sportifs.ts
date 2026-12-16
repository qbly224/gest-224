// Programmes sportifs prêts à l'emploi (génération par règles, pas d'appel
// IA) : chaque programme est une progression fixe sur plusieurs semaines,
// dans l'esprit des plans "débutant" des applications de coaching sportif.
// jourSemaine : 0 = jour du début choisi par l'utilisateur, puis +2/+4
// jours pour répartir les séances dans la semaine sans les coller.

export type SeanceProgramme = {
  semaine: number; // 0-indexé
  jourSemaine: number; // décalage en jours depuis le lundi de la semaine
  activite: string;
  dureeMinutes: number;
  notes: string;
};

export type ProgrammeSportif = {
  id: string;
  label: string;
  description: string;
  seances: SeanceProgramme[];
};

function programmeCourseA5km(): SeanceProgramme[] {
  const semaines = [
    { duree: 20, notes: "Alternance 1 min course / 1 min marche, 10 cycles." },
    { duree: 22, notes: "Alternance 2 min course / 1 min marche, 7 cycles." },
    { duree: 25, notes: "Alternance 3 min course / 1 min marche, 6 cycles." },
    { duree: 28, notes: "Alternance 5 min course / 1 min marche, 4 cycles." },
    { duree: 30, notes: "Course continue à allure confortable." },
    { duree: 32, notes: "Course continue, viser une allure légèrement plus rapide." },
    { duree: 35, notes: "Course continue, dernière ligne droite avant l'objectif." },
    { duree: 35, notes: "Semaine 8 : tenter les 5 km en continu." },
  ];
  const seances: SeanceProgramme[] = [];
  semaines.forEach((s, semaine) => {
    for (const jourSemaine of [0, 2, 4]) {
      seances.push({ semaine, jourSemaine, activite: "Course à pied", dureeMinutes: s.duree, notes: s.notes });
    }
  });
  return seances;
}

function programmeRemiseEnForme(): SeanceProgramme[] {
  const seances: SeanceProgramme[] = [];
  for (let semaine = 0; semaine < 6; semaine++) {
    const duree = 25 + semaine * 2;
    seances.push({
      semaine,
      jourSemaine: 0,
      activite: "Cardio (vélo, course, elliptique...)",
      dureeMinutes: duree,
      notes: "Allure modérée, tu dois pouvoir tenir une conversation.",
    });
    seances.push({
      semaine,
      jourSemaine: 2,
      activite: "Renforcement musculaire",
      dureeMinutes: 30,
      notes: "Circuit poids du corps : squats, pompes, gainage, fentes.",
    });
    seances.push({
      semaine,
      jourSemaine: 4,
      activite: "Marche active ou cardio léger",
      dureeMinutes: 30,
      notes: "Séance de récupération active.",
    });
  }
  return seances;
}

function programmeRenforcement(): SeanceProgramme[] {
  const seances: SeanceProgramme[] = [];
  for (let semaine = 0; semaine < 6; semaine++) {
    const series = 3 + Math.floor(semaine / 2);
    seances.push({
      semaine,
      jourSemaine: 0,
      activite: "Renforcement - haut du corps",
      dureeMinutes: 35,
      notes: `${series} séries : pompes, tirage, développé épaules.`,
    });
    seances.push({
      semaine,
      jourSemaine: 2,
      activite: "Renforcement - bas du corps",
      dureeMinutes: 35,
      notes: `${series} séries : squats, fentes, pont fessier.`,
    });
    seances.push({
      semaine,
      jourSemaine: 4,
      activite: "Gainage et mobilité",
      dureeMinutes: 25,
      notes: "Gainage, étirements, mobilité articulaire.",
    });
  }
  return seances;
}

export const PROGRAMMES_SPORTIFS: ProgrammeSportif[] = [
  {
    id: "course_5km",
    label: "Course à pied : objectif 5 km",
    description: "8 semaines, 3 séances par semaine, progression douce de la marche/course vers 5 km en continu.",
    seances: programmeCourseA5km(),
  },
  {
    id: "remise_en_forme",
    label: "Remise en forme générale",
    description: "6 semaines, 3 séances par semaine : cardio, renforcement, récupération active.",
    seances: programmeRemiseEnForme(),
  },
  {
    id: "renforcement",
    label: "Renforcement musculaire",
    description: "6 semaines, 3 séances par semaine : haut du corps, bas du corps, gainage.",
    seances: programmeRenforcement(),
  },
];

export function trouverProgramme(id: string): ProgrammeSportif | undefined {
  return PROGRAMMES_SPORTIFS.find((p) => p.id === id);
}
