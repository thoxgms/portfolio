# Portfolio de Thomas Gomes

Site one-page en HTML, CSS et JavaScript pur : aucun framework, aucune étape de build.
Ce que tu vois dans les fichiers est exactement ce que Netlify publie.

## Structure

```
portfolio/
├── index.html               la page principale (toutes les sections)
├── merci.html               page affichée après l'envoi du formulaire
├── 404.html                 page « introuvable » (utilisée automatiquement par Netlify)
├── projets/
│   └── modele-projet.html   gabarit à copier pour chaque page détail de projet
├── css/style.css            tout le style, commenté par section (sommaire en tête de fichier)
├── js/main.js               menu mobile, lien actif dans la nav, année du footer
└── assets/
    ├── cv/                  ton CV en PDF (cv-thomas-gomes.pdf, provisoire pour l'instant)
    ├── fonts/               police Archivo auto-hébergée
    └── img/                 photo, logos, icônes de compétences (skills/), images des projets, favicon
```

Règle à garder : **noms de fichiers en minuscules, sans espaces ni accents**
(`station-meteo.jpg`, pas `Station Météo.JPG`). Netlify tourne sous Linux, qui
distingue `.jpg` et `.JPG`.

## Remplir le contenu

Tout ce qui est à compléter est marqué `TODO(...)` dans un commentaire HTML, et le
texte provisoire est entre `[crochets]`. Dans VS Code : `Ctrl+Shift+F`, cherche
`TODO` puis `[`.

- **CV** : remplace `assets/cv/cv-thomas-gomes.pdf` par ton vrai CV, en gardant le même nom.
- **Projets** : mets une image 16:10 (environ 800 × 500 px) dans `assets/img/projets/`
  et change le `src` de la carte.
- **Page détail d'un projet** : copie `projets/modele-projet.html`, renomme-la
  (ex. `projets/station-meteo.html`), remplis-la, puis fais pointer le lien
  « En savoir plus » de la carte vers ce fichier.
- **Couleurs** : toutes dans le bloc `:root` en haut de `css/style.css` (bleus marine, ambre, cyan).
- **Texte animé du hero** : la liste des expressions est dans l'attribut `data-words` de `index.html`.
- **Nouvelle compétence avec icône** : ajoute l'image (carrée, minuscules) dans `assets/img/skills/` et copie un `<li class="skill">`.

## Prévisualiser en local

Option la plus simple : double-clic sur `index.html`. Tout s'affiche, sauf l'envoi
du formulaire (il ne fonctionne qu'une fois en ligne sur Netlify).

Option recommandée, un petit serveur local (Python est déjà sur ta machine) :

```bash
cd chemin/vers/portfolio
python -m http.server 8000
```

Puis ouvre <http://localhost:8000> dans le navigateur. `Ctrl+C` pour arrêter.
Alternative dans VS Code : l'extension « Live Server » (clic droit sur `index.html`,
« Open with Live Server ») recharge la page à chaque sauvegarde.

## Déployer sur Netlify

### Méthode 1 : glisser-déposer (la plus rapide pour un premier essai)

1. Crée un compte sur <https://app.netlify.com> (connexion GitHub possible).
2. Menu **Sites** puis **Add new site** > **Deploy manually**.
3. Glisse le **dossier `portfolio`** entier dans la zone de dépôt.
4. Netlify te donne une adresse en `xxx.netlify.app`. Tu peux la renommer dans
   **Site configuration** > **Change site name**.
5. Pour une mise à jour : onglet **Deploys**, glisse à nouveau le dossier.

### Méthode 2 : via GitHub (recommandée ensuite, chaque `git push` met le site à jour)

1. Crée un dépôt GitHub (ex. `portfolio`) et pousse le contenu du dossier à la racine :
   ```bash
   cd chemin/vers/portfolio
   git init
   git add .
   git commit -m "Premier jet du portfolio"
   git branch -M main
   git remote add origin https://github.com/thoxgms/portfolio.git
   git push -u origin main
   ```
2. Sur Netlify : **Add new site** > **Import an existing project** > **GitHub**,
   choisis le dépôt.
3. Réglages de build : **Build command** vide, **Publish directory** `.` (point).
4. **Deploy**. Ensuite, chaque push sur `main` redéploie automatiquement.

### Activer et tester le formulaire de contact

1. Dans Netlify : **Site configuration** > **Forms**, clique **Enable form detection**
   si ce n'est pas déjà actif, puis redéploie (Netlify détecte le formulaire
   `contact` pendant le déploiement).
2. Envoie un message de test depuis le site en ligne : tu dois arriver sur
   `merci.html`, et le message apparaît dans l'onglet **Forms**.
3. Pour le recevoir par e-mail : **Forms** > **Form notifications** >
   **Add notification** > **Email notification**.

Le champ caché `bot-field` est un piège anti-spam (honeypot) : ne le supprime pas.

### Nom de domaine (optionnel)

**Domain management** > **Add a domain** si tu veux réutiliser un domaine à toi.
Netlify fournit le HTTPS gratuitement.
