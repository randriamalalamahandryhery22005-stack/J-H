# JH MADA OFISIALY — AI STUDIO 2.7

## Fonctionnement
- L'Espace client est recentré sur le créateur IA, les sites publiés et les fichiers livrés.
- Le client décrit le site en texte libre, génère un aperçu puis peut télécharger séparément `index.html`, `style.css` et `app.js`.
- Le bouton **Publier mon site** publie ces trois fichiers dans le bucket public Supabase `jh-published-sites`. Le lien public est listé dans **Mes sites publiés**.
- Générer et republier avec le même compte et le même brief/slug met à jour les fichiers au même lien public.
- Pour une demande APK, le client sélectionne **Application APK** puis utilise **Envoyer à l'administrateur**. L'administrateur télécharge le code source, réalise la conversion/compilation Android et téléverse l'APK final dans l'espace administrateur. Le client le récupère dans **Mes fichiers livrés**.
- L'administrateur conserve le panneau de gestion existant, les codes sources reçus et la livraison de fichiers.

## Activation requise dans Supabase
1. Ouvrir SQL Editor dans le projet Supabase.
2. Exécuter `supabase-schema-publish-2.7.sql`.
3. Vérifier que le bucket `jh-published-sites` existe et est public en lecture.
4. Déployer la Edge Function existante `jh-generate-site` et ajouter `OPENAI_API_KEY` dans Edge Function Secrets pour activer la génération IA réelle.
5. Déployer le dossier du projet sur Vercel.

## Important
- Les liens publics utilisent le format Supabase Storage `.../storage/v1/object/public/jh-published-sites/<user-id>/<slug>/index.html`.
- Le bucket est public en lecture : toute personne ayant le lien peut consulter le site. Ne publiez pas de données privées ou mots de passe dans le contenu généré.
- La génération IA nécessite la Edge Function configurée. Sans elle, le générateur de secours local peut produire une maquette simple.
- La compilation APK n'est pas exécutée automatiquement dans le navigateur : elle reste une tâche d'administration et nécessite un processus Android de build. L'APK final est ensuite livré par l'admin.
- Les fichiers téléchargeables séparément sont `index.html`, `style.css` et `app.js`. Le navigateur lance trois téléchargements.
