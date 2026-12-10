# Test de phishing interne — Hympyr Energies

Dépôt prêt à déployer pour une campagne de sensibilisation au phishing.
Page web de retournement bienveillant + mesure **anonyme** des clics par service.

> ⚠️ **Préalable obligatoire avant tout envoi** : la responsable doit informer en amont
> les représentants du personnel (CSE) qu'une campagne de sensibilisation aura lieu
> (sans préciser quand). Conformité CNIL : finalité claire, proportionnalité,
> **aucune sanction individuelle**, résultats anonymisés.

## Contenu
```
index.html                              → la page (glitch ~2,5 s puis révélation + 3 indices)
mail-piege.md                           → le mail piège type (scénario « Document partagé »)
supabase/migrations/47_phishing_clics.sql → table + fonction d'enregistrement anonyme
supabase/functions/phishing-clic/index.ts → fonction Edge qui reçoit les clics
```

L'URL de la fonction est **déjà branchée** dans `index.html`
(`https://cmvkijtlkzfwnzipgstc.supabase.co/functions/v1/phishing-clic`).

## Déploiement — 3 étapes

### 1. Base de données (SQL Editor Supabase)
Projet **hympyr** → SQL Editor → coller `supabase/migrations/47_phishing_clics.sql` → **Run**.
Crée la table `phishing_clics` (verrouillée) et la fonction `phishing_enregistrer_clic`.

### 2. Fonction Edge
```bash
supabase functions deploy phishing-clic --project-ref cmvkijtlkzfwnzipgstc --no-verify-jwt
```
`--no-verify-jwt` est **indispensable** : les destinataires ne sont pas connectés au portail.
`SUPABASE_URL` et `SUPABASE_ANON_KEY` sont fournies automatiquement par l'environnement.

### 3. Page (GitHub Pages)
- Dépôt **public** sous `hympyr-energies` (ex. `phishing-test`), avec `index.html` à la racine.
- Settings → Pages → Branch `main` / dossier `/ (root)`.
- La page sera servie sur `https://hympyr-energies.github.io/<dépôt>/`.

> La fonction autorise déjà l'origine `https://hympyr-energies.github.io`.
> Si tu héberges ailleurs, ajoute le secret `PH_ALLOWED_ORIGIN` sur la fonction.

## Les liens à mettre dans le mail (un code par service, jamais un nom)
```
https://hympyr-energies.github.io/<dépôt>/?s=COMPTA
https://hympyr-energies.github.io/<dépôt>/?s=EXPLOITATION
https://hympyr-energies.github.io/<dépôt>/?s=COMMERCE
https://hympyr-energies.github.io/<dépôt>/?s=DIRECTION
https://hympyr-energies.github.io/<dépôt>/?s=LOGISTIQUE
```

## Lire les résultats
SQL Editor du projet hympyr :
```sql
select service, count(*) as clics, min(clic_le) as premier, max(clic_le) as dernier
from public.phishing_clics
group by service
order by clics desc;
```
Taux de clic d'un service = `clics ÷ effectif du service` (l'effectif reste hors base,
connu de la responsable). Pour repartir à zéro : `truncate public.phishing_clics;`

## Pousser le dépôt
```bash
# depuis ce dossier
git init && git add . && git commit -m "Test de phishing interne — page + mesure anonyme"
git branch -M main
git remote add origin git@github.com:hympyr-energies/phishing-test.git
git push -u origin main
```

## Ce que la mesure NE stocke jamais
Pas de nom, pas d'adresse IP, pas de user-agent, pas de cookie. Uniquement le **code de
service** et l'heure du clic.
