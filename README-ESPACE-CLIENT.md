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
