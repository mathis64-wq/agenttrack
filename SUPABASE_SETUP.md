# AgentTrack — activation de la connexion multi-téléphone

Cette configuration utilise le forfait gratuit Supabase. Aucun compte agent n'est créé par défaut. Le responsable LESAGEM crée chaque compte.

## 1. Créer le projet gratuit
1. Ouvrir https://supabase.com/ et créer un projet Free.
2. Choisir un mot de passe fort pour la base et conserver-le en lieu sûr.
3. Dans Project Settings > API, copier le Project URL et la clé publique **anon / publishable**.

## 2. Créer le compte responsable
Dans Supabase > Authentication > Users > Add user :
- Email : `lesagem@agenttrack.invalid`
- Password : reprendre le mot de passe du compte responsable AgentTrack actuel.
- Confirmer l'utilisateur si l'option est proposée.

Puis dans SQL Editor, exécuter `supabase/schema.sql`, puis exécuter cette requête en remplaçant l'UUID par celui du nouvel utilisateur visible dans Authentication > Users :

```sql
insert into public.profiles (id, username, display_name, role)
values ('UUID_DU_COMPTE', 'LESAGEM', 'Responsable', 'manager');
```

Ne créez aucun autre compte dans Authentication à la main : les comptes agents doivent être créés depuis le responsable.

## 3. Déployer la fonction de création de comptes
Déployer `supabase/functions/create-agent-account/index.ts` comme fonction Edge nommée `create-agent-account`.
Dans Supabase > Edge Functions > Secrets, ajouter le secret :
- Nom : `SUPABASE_SERVICE_ROLE_KEY`
- Valeur : la clé secrète service_role / secret du projet.

**Ne jamais coller cette clé dans AgentTrack, GitHub ou une conversation.** Les variables SUPABASE_URL et SUPABASE_ANON_KEY sont fournies automatiquement par Supabase aux fonctions.

## 4. Connexion du site
Dans AgentTrack, les prochaines modifications du client utiliseront :
- Project URL
- clé publique anon / publishable

Ces deux valeurs sont destinées au navigateur. La clé service_role reste uniquement côté serveur.

## Important
Les fichiers d'infrastructure préparent la base sécurisée et la création des comptes. La connexion multi-téléphone n'est pas encore activée dans le site tant que le client AgentTrack n'a pas été raccordé au projet Supabase et que le compte responsable n'a pas été initialisé.
