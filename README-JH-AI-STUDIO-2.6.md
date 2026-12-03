# JH AI Studio — Version 2.6

L'espace client a été simplifié : le client décrit son besoin dans un seul champ, choisit uniquement le livrable (Site Web ou APK), puis génère un aperçu et transmet le code source à l'administrateur.

## Activation de la génération IA réelle

La génération IA réelle utilise une fonction Supabase Edge côté serveur. La clé OpenAI ne doit jamais être placée dans `script.js`, `index.html` ou `supabase-config.js`.

1. Déployer la fonction `supabase/functions/jh-generate-site/index.ts` sous le nom `jh-generate-site`.
2. Dans Supabase Dashboard → Edge Functions → Secrets, ajouter `OPENAI_API_KEY` avec une clé API OpenAI valide.
3. Vérifier que l'appel aux Edge Functions est autorisé pour les utilisateurs connectés.
4. Tester depuis Espace client → Créer mon site.

Commande CLI possible depuis un environnement de développement :

```bash
supabase functions deploy jh-generate-site
supabase secrets set OPENAI_API_KEY=VOTRE_CLE_API
```

La clé API est conservée côté serveur uniquement. L'utilisation de l'API peut entraîner des frais OpenAI selon le compte et le volume de génération.

## Mode de secours

Si la fonction IA n'est pas encore déployée ou si aucun secret n'est configuré, l'interface produit un modèle HTML de secours basé sur le texte fourni et affiche clairement que la génération IA n'est pas activée. Elle ne prétend pas que ce mode de secours est une génération IA.

## Flux client

- Le client saisit une description libre.
- Il choisit Site Web ou APK.
- L'IA retourne un document HTML autonome et responsive (si la fonction est activée).
- Le client consulte l'aperçu et transmet le code source.
- La commande et le code source sont enregistrés dans les tables et le stockage déjà utilisés par le flux JH 2.5.
- Pour APK, l'administrateur utilise le site généré comme base de conversion et compile/livre le fichier APK.

Les autres menus, pages, tarifs, authentification, paiements, commandes et administration n'ont pas été volontairement modifiés.
