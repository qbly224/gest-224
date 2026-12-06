-- Un même email peut désormais être rattaché à plusieurs espaces (cf.
-- lib/actions/auth.ts, signUp/signIn) : une identité n'est plus liée à une
-- unique ligne "users", l'unicité du mot de passe entre espaces étant
-- assurée applicativement (propagation dans reinitialiserMotDePasse).
DROP INDEX "users_email_key";

CREATE INDEX "users_email_idx" ON "users"("email");
