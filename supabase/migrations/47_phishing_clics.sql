-- =====================================================================
-- Sensibilisation phishing · mesure ANONYME des clics par service
--
-- À coller dans Supabase > SQL Editor, puis Run. Tout ou rien ; rejouable.
--
-- Ce que fait le script :
--   1. Crée public.phishing_clics : une ligne par clic, avec SEULEMENT le code
--      de service (ex. COMPTA) et l'horodatage. Aucun nom, aucune adresse IP,
--      aucun user-agent, aucun cookie. Rien de nominatif n'est stocké.
--   2. phishing_enregistrer_clic(code) : fonction SECURITY DEFINER appelée par la
--      fonction Edge « phishing-clic » pour insérer un clic. Le code est nettoyé
--      et mis en majuscules ; les valeurs vides deviennent « INCONNU ».
--   3. La table reste verrouillée (RLS, aucune policy) : personne ne peut la lire
--      via l'API. On la consulte uniquement ici, dans le SQL Editor (requête en bas).
--
-- RGPD : finalité = sensibilisation ; données agrégées par service, pas par personne ;
--        aucune donnée permettant de réidentifier un collaborateur.
-- =====================================================================
begin;

-- ---------- 1. table ----------
create table if not exists public.phishing_clics (
  id      bigint generated always as identity primary key,
  service text not null,
  clic_le timestamptz not null default now()
);
comment on table public.phishing_clics is
  'Sensibilisation phishing : un clic = une ligne (code de service + heure). Anonyme, jamais nominatif. Écrit uniquement par phishing_enregistrer_clic.';

alter table public.phishing_clics enable row level security;
-- Pas de policy volontairement : la table est inaccessible via l'API publique.
-- Seule la fonction SECURITY DEFINER ci-dessous peut y écrire.

create index if not exists phishing_clics_service_idx on public.phishing_clics (service);

-- ---------- 2. insertion contrôlée ----------
create or replace function public.phishing_enregistrer_clic(p_service text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
begin
  -- on ne garde que lettres/chiffres/_/- , en majuscules, max 40 caractères
  v_code := upper(regexp_replace(coalesce(p_service, ''), '[^a-zA-Z0-9_\-]', '', 'g'));
  v_code := left(v_code, 40);
  if v_code = '' then
    v_code := 'INCONNU';
  end if;
  insert into public.phishing_clics (service) values (v_code);
end;
$$;

revoke all on function public.phishing_enregistrer_clic(text) from public;
grant execute on function public.phishing_enregistrer_clic(text) to anon, authenticated;

commit;

-- =====================================================================
-- RÉSULTATS (à lancer quand tu veux, ici dans le SQL Editor)
-- Nombre de clics par service + première/dernière occurrence.
-- Le TAUX de clic se calcule à la main : clics / nb de destinataires du service
-- (ce dénominateur reste hors de la base, connu de ta responsable).
-- =====================================================================
-- select service,
--        count(*)        as clics,
--        min(clic_le)    as premier_clic,
--        max(clic_le)    as dernier_clic
-- from public.phishing_clics
-- group by service
-- order by clics desc;

-- Pour repartir à zéro avant une nouvelle campagne :
-- truncate public.phishing_clics;
