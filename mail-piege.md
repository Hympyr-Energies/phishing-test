# Mail piège — test de vigilance interne

> Objet de l'exercice : mesurer le réflexe de clic, **sans piéger de façon humiliante**.
> Le mail doit avoir l'air externe et un peu pressant, mais rester inoffensif.
> **Ne jamais imiter une vraie organisation, une marque ou une personne réelle.**

---

## Scénario recommandé — « Document sécurisé partagé »

C'est le scénario le plus universel (tous les services le reçoivent de façon crédible)
et le plus pédagogique : il contient proprement les **3 indices** repris sur la page de révélation.

**Expéditeur affiché :** `Espace Documents` — `partage@hympyr-docs-secure.com`
> ⚠️ Domaine volontairement faux et proche sans être celui d'Hympyr → c'est l'**indice n°1**.
> Utiliser une boîte de test créée pour l'occasion, jamais une vraie adresse de collègue.

**Objet :** `Un document vous a été partagé — action requise sous 24 h`

**Corps :**

```
Bonjour,

Un document a été déposé dans votre espace sécurisé et vous est destiné.

   📄  Document partagé : « Note_interne_decembre.pdf »
   🔒  Accès protégé — disponible 24 h

Pour des raisons de sécurité, ce partage expire automatiquement.
Merci de le consulter avant la fin de validité, faute de quoi votre accès
sera suspendu.

        ➜  Consulter le document
           ( le lien affiche : https://espace.hympyr-docs.fr/doc )
           ( destination réelle : https://<page de sensibilisation>?s=CODE_SERVICE )

Service Partage de documents
Message automatique — merci de ne pas répondre
```

### Les 3 indices intégrés (à faire correspondre avec la page)
1. **L'adresse de l'expéditeur** — domaine `hympyr-docs-secure.com`, qui n'est pas le domaine d'Hympyr.
2. **L'urgence / la menace** — « sous 24 h », « votre accès sera suspendu ».
3. **Le lien qui ment** — le texte affiché (`espace.hympyr-docs.fr`) diffère de la vraie destination.

---

## Le lien à insérer (porte le code de service, jamais un nom)

Chaque service reçoit la **même page** mais avec un code différent dans l'URL :

| Service (exemple)       | Lien à mettre dans le mail                    |
|-------------------------|-----------------------------------------------|
| Comptabilité            | `https://<page>?s=COMPTA`                      |
| Exploitation / tournées | `https://<page>?s=EXPLOITATION`               |
| Commerce / ADV          | `https://<page>?s=COMMERCE`                    |
| Direction / admin       | `https://<page>?s=DIRECTION`                   |
| Atelier / logistique    | `https://<page>?s=LOGISTIQUE`                  |

Le code sert **uniquement** à agréger le taux de clic par service. Aucune donnée
nominative n'est transmise ni stockée.

---

## 2 scénarios alternatifs (si tu préfères)

**B — « Boîte mail saturée »**
Objet : `Votre messagerie est pleine — réactivez l'envoi sous 24 h`.
Même structure, mêmes 3 indices. Très courant, un peu plus « technique ».

**C — « Remboursement / avoir à valider »**
Objet : `Un avoir de 48,90 € est en attente de validation`.
Joue sur l'appât du gain plutôt que la peur. Efficace, mais à manier avec tact
(peut sembler plus « manipulateur » auprès de certains collègues).

> Si tu choisis B ou C, je réécris les 3 indices de la page pour qu'ils collent
> au scénario (c'est un simple ajustement de texte).

---

## Garde-fous de rédaction
- Pas de pièce jointe exécutable — **uniquement un lien** vers la page web.
- Aucune marque, aucun logo, aucun nom d'organisation ou de personne réelle.
- Ton du mail crédible mais sobre ; la bienveillance arrive **sur la page**, pas dans le piège.
- Boîte d'envoi dédiée au test, supprimée ensuite.
