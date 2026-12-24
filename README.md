# Dino guide

Site d'aide non officiel de DinoRPG Remastered, en français, anglais et espagnol. Il est généré à partir du code source du jeu.

## Mise en ligne (une seule fois)

1. Sur GitHub, créez un dépôt **public**, par exemple `dinoland-guide`, sans README.
2. Envoyez-y tout le contenu de ce dossier, **y compris le dossier caché `.github`**, sur la branche `main` :
   ```sh
   git init -b main && git add . && git commit -m "Premier envoi"
   git remote add origin https://github.com/VOTRE-COMPTE/dinoland-guide.git
   git push -u origin main
   ```
3. Dans **Settings → Pages**, choisissez **Source : GitHub Actions**.
4. Dans **Actions → Mettre le site à jour**, cliquez sur **Run workflow**.

Le site s'ouvre à l'adresse `https://VOTRE-COMPTE.github.io/dinoland-guide/`.

## Mises à jour

Chaque jour à 4 h 17 UTC, GitHub relit le code du jeu, régénère le site, vérifie les liens et le publie.

| Ce qui change dans le jeu | Ce qui se passe |
| --- | --- |
| Mission, objet, compétence, monstre, lieu, boutique, plan de donjon | La page se met à jour seule, et la page Nouveautés l'annonce |
| Une zone devient accessible | Elle passe seule de « À venir » à « Lieux » |
| Une quête déjà décrite est modifiée | Un ticket « Guide à relire » s'ouvre sur GitHub ; rien ne s'affiche sur le site |
| Une nouvelle grande aventure arrive | Le ticket le signale : il faut écrire sa page |
| Les développeurs réorganisent leurs fichiers | La génération échoue, l'ancien site reste en ligne et GitHub vous prévient |

GitHub suspend les tâches planifiées d'un dépôt public resté 60 jours sans activité. Il suffit alors de les réactiver dans l'onglet Actions.

## Modifier les textes

- `content/quests.ts` : pages de quêtes, objets de quête, accès aux missions
- `content/upcoming.ts` : contenus à venir
- `content/site.json` : nom du site

Chaque texte s'écrit dans l'ordre français, anglais, espagnol. Les codes comme `{p:dnv}` ou `{i:cloud_burger}` sont remplacés par le nom officiel dans chaque langue.

Après avoir relu un guide face au code du jeu, validez-le avec `npm run review`, puis envoyez `content/checked.json`. L'avis disparaît.

## Essayer sur son ordinateur

Il faut Node.js 22.

```sh
git clone --depth 1 https://github.com/DinoCore-Labs/DinoRPG-Remastered game
npm ci
npm run build
npm run check
```

Ouvrez ensuite `dist/index.html`.
