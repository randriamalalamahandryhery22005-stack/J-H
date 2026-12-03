# JH MADA OFISIALY — Espace Client Premium 2.2

## Fonctionnalités livrées dans l'interface
- Création de compte et connexion e-mail / mot de passe via Supabase Auth.
- Réinitialisation du mot de passe par e-mail et changement après ouverture du lien.
- Tableau de bord avec compteurs de projets.
- Dépôt d'une nouvelle demande depuis l'espace client.
- Liste des commandes, référence, date, budget, statut et progression.
- Profil client modifiable : nom, téléphone et entreprise.
- Messagerie rattachée à chaque commande.
- Interface administrateur : liste globale des commandes, compteurs et modification du statut, de la progression et de la note de suivi.
- Mise en page adaptée aux téléphones Android.

## Activation backend obligatoire
1. Le projet Supabase et les identifiants publics sont déjà renseignés dans `supabase-config.js`.
2. Si le schéma initial n'a pas encore été exécuté, exécuter d'abord `supabase-schema.sql` dans Supabase > SQL Editor.
3. Exécuter ensuite `supabase-schema-espace-client.sql` dans Supabase > SQL Editor. Ce second script ajoute les champs profil, notes de suivi et table de messagerie avec RLS.
4. Dans Supabase > Authentication > URL Configuration, définir l'URL Vercel finale dans Site URL et Redirect URLs.
5. Dans Authentication > Providers > Email, vérifier les réglages de confirmation d'adresse e-mail.
6. Créer le compte propriétaire depuis l'Espace client. Puis attribuer le rôle admin depuis SQL Editor en remplaçant l'adresse :

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'VOTRE_EMAIL');
```

7. Redéployer le dossier du site sur Vercel.

## Sécurité et limites
- La clé `sb_publishable_...` est une clé publique destinée au navigateur. Ne jamais ajouter une clé `service_role` dans le site.
- Les commandes et messages sont filtrés par les politiques RLS. Le rôle administrateur est attribué uniquement côté SQL.
- Les fichiers livrables, les notifications push et l'encaissement automatique ne sont pas inclus dans cette version. Ne pas annoncer un paiement comme reçu tant qu'un prestataire de paiement n'a pas été intégré et vérifié.
- L'interface ne peut être déclarée opérationnelle en production qu'après exécution des scripts SQL et test réel de création de compte, connexion, commande, messagerie et droits administrateur.


## Version Premium 2.4 — devis, paiements et livraisons

1. Exécuter `supabase-schema-premium-2.4.sql` après les deux scripts SQL précédents.
2. Le propriétaire se connecte avec son compte administrateur existant. Le rôle `admin` reste attribué uniquement depuis SQL par le propriétaire du projet.
3. Pour chaque commande, l'administrateur fixe un devis individuel compris entre 50 000 et 450 000 Ar, ajuste l'étape et la progression, puis enregistre.
4. Le client transfère exactement le montant du devis au `+261 38 39 551 05`, au nom de `Mahandry Hery RANDRIAMALALALA`, par MVola, Orange Money ou Airtel Money. Il saisit ensuite la référence de transaction reçue par SMS.
5. L'administrateur compare cette référence avec le SMS/relevé reçu sur son propre téléphone et saisit la référence exacte dans le champ privé de validation. Le serveur n'approuve le paiement que si les deux références correspondent. Une demande expire après 24 heures ; pg_cron est utilisé automatiquement si disponible, sinon elle est expirée au prochain chargement de l'espace.
6. Après paiement approuvé, l'administrateur peut téléverser le site, l'APK ou les fichiers livrables (50 Mo maximum). Le fichier est privé et téléchargeable uniquement par le client propriétaire et l'administrateur.

### Limite importante — SMS et Mobile Money

Cette version ne déclenche pas automatiquement un SMS sortant vers le numéro administrateur et ne se connecte pas directement aux opérateurs Mobile Money. Le contrôle est réel côté base de données, mais la vérification repose sur la comparaison manuelle par l'administrateur avec le SMS/relevé de transaction reçu sur son téléphone. Pour envoyer automatiquement des SMS, il faudra intégrer un fournisseur SMS autorisé ou une API officielle opérateur et configurer ses identifiants côté serveur (Edge Function), jamais dans le navigateur.

Les statuts de commande, les devis, les paiements et les fichiers livrés sont stockés dans Supabase. L'espace client nécessite l'exécution des scripts SQL, une configuration Supabase valide et des tests en production avant ouverture au public.
