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
La fonction utilise la variable serveur `SUPABASE_SERVICE_ROLE_KEY` fournie par Supabase. Si elle n'apparaît pas dans l'environnement de la fonction, ajouter la clé secrète du projet dans Edge Functions > Secrets sous le nom `AGENTTRACK_SERVICE_ROLE_KEY` (le code accepte aussi ce nom).

**Ne jamais coller cette clé dans AgentTrack, GitHub ou une conversation.** Les variables serveur restent uniquement dans l'environnement Edge Functions.

## 4. Renseigner la connexion du site
Dans le fichier `index.html` du dépôt, remplacer les deux valeurs vides en haut du script :
- `SUPABASE_URL` : Project URL
- `SUPABASE_ANON_KEY` : clé publique anon / publishable

Ces deux valeurs sont destinées au navigateur. La clé service_role reste uniquement côté serveur. Une fois ces valeurs enregistrées et le site redéployé, l'écran de connexion utilisera Supabase Auth et le responsable pourra créer les comptes agents depuis l'onglet Comptes.

## Important
Le dépôt contient le schéma SQL, la fonction Edge de création des comptes et le raccordement du formulaire de connexion / création de comptes à Supabase. Il faut encore créer le projet, initialiser le compte responsable, déployer la fonction, renseigner l'URL et la clé publique, puis redéployer le site. Les autres données de l'application (tâches, résultats, progression et notes) sont encore stockées localement : leur synchronisation entre téléphones sera une étape distincte.
