# User Stories - Red Tetris

## Table des matières

- [HomePage](#homepage)
- [LobbyPage](#lobbypage)
- [GamePage](#gamepage)
- [Modales & Composants Globaux](#modales--composants-globaux)

---

## HomePage

### Authentification & Accueil

#### US-H001: Affichage de la page d'accueil
**En tant que** utilisateur non authentifié
**Je veux** voir la page d'accueil avec les options d'authentification
**Pour que** je puisse accéder au jeu

**Critères d'acceptation:**
- [ ] La page affiche un titre "Red Tetris"
- [ ] Trois boutons sont visibles : "Jouer en tant qu'invité", "Se connecter", "S'inscrire"
- [ ] Le layout est responsive (mobile, tablette, desktop)
- [ ] La page charge sans erreur

**Données de test:**
- Page URL: `http://localhost:3000`
- Boutons attendus: `guestButton`, `loginButton`, `registerButton`

---

#### US-H002: Jouer en tant qu'invité
**En tant que** utilisateur pressé
**Je veux** accéder au jeu rapidement sans créer de compte
**Pour que** je puisse commencer à jouer immédiatement

**Critères d'acceptation:**
- [ ] Clic sur "Jouer en tant qu'invité" génère un `username` aléatoire (ex: `Guest_12345`)
- [ ] Un événement Socket `register` est envoyé avec ce username
- [ ] L'utilisateur est redirigé vers la page d'accueil avec la liste des joueurs en ligne
- [ ] Le username généré est affiché en haut à droite de l'interface
- [ ] Un événement `register` est reçu par le serveur avec le username

**Données de test:**
- Username généré: `Guest_${Math.random()}`
- Socket event attendu: `{ event: 'register', data: { username: 'Guest_12345' } }`

**Edge cases:**
- [ ] Clic multiple sur le bouton "invité" ne crée qu'une seule connexion
- [ ] Fermeture de la page après clic → déconnexion du Socket

---

#### US-H003: S'inscrire avec identifiants
**En tant que** nouvel utilisateur
**Je veux** créer un compte avec email et mot de passe
**Pour que** je puisse accéder au jeu de manière persistante

**Critères d'acceptation:**
- [ ] Clic sur "S'inscrire" ouvre un formulaire avec champs: email, password, confirmPassword
- [ ] Validation: email format valide (ex: `user@example.com`)
- [ ] Validation: password minimum 6 caractères
- [ ] Validation: password === confirmPassword
- [ ] Clic sur "S'inscrire" envoie requête POST `/api/auth/register`
- [ ] Réponse 201 → redirect vers LoginPage
- [ ] Réponse 400 (email déjà utilisé) → affiche erreur "Email already exists"
- [ ] Réponse 400 (validation échouée) → affiche erreurs de validation

**Données de test:**
- Email valide: `alice@example.com`
- Email invalide: `invalid-email`, `user@`, `@domain.com`
- Password valide: `MyPassword123`
- Password invalide: `short` (< 6 chars)
- Requête API: `POST /api/auth/register { email, password }`

**Edge cases:**
- [ ] Inscriptions avec le même email → 400 "Email already exists"
- [ ] Fermeture du formulaire → retour à HomePage sans enregistrement
- [ ] XSS: email `<script>alert('xss')</script>@example.com` → échappé et enregistré sans exécution

---

#### US-H004: Se connecter avec identifiants
**En tant que** utilisateur enregistré
**Je veux** me connecter avec email et mot de passe
**Pour que** je retrouve mon compte

**Critères d'acceptation:**
- [ ] Clic sur "Se connecter" ouvre un formulaire avec champs: email, password
- [ ] Clic sur "Se connecter" envoie requête POST `/api/auth/login`
- [ ] Réponse 200 → redirect vers lobby, username affiché
- [ ] Réponse 401 (identifiants incorrects) → affiche erreur "Invalid email or password"
- [ ] Réponse 400 (champs manquants) → affiche "Email and password required"

**Données de test:**
- Email: `alice@example.com`
- Password: `MyPassword123`
- Requête API: `POST /api/auth/login { email, password }`

**Edge cases:**
- [ ] Tentative de login avec email inexistant → 401
- [ ] Tentative de login avec password incorrect → 401
- [ ] Clic sur "Se connecter" avec champs vides → validation client avant envoi

---

#### US-H005: Déconnexion
**En tant que** utilisateur connecté
**Je veux** me déconnecter et revenir à la page d'accueil
**Pour que** un autre utilisateur puisse utiliser l'appareil

**Critères d'acceptation:**
- [ ] Bouton "Déconnexion" visible en haut à droite
- [ ] Clic → déconnexion Socket, suppression du token local
- [ ] Redirection vers HomePage
- [ ] Username n'est plus affiché

**Données de test:**
- Bouton: `logoutButton`
- Avant: `localStorage.token = 'abc123'`
- Après: `localStorage.token == null`

---

### Lobby & Liste des joueurs en ligne

#### US-H006: Affichage de la liste des joueurs en ligne
**En tant que** joueur authentifié
**Je veux** voir tous les joueurs actuellement en ligne avec leurs noms
**Pour que** je puisse les inviter à jouer

**Critères d'acceptation:**
- [ ] Une liste affiche tous les joueurs en ligne (excluant le joueur actuel)
- [ ] Chaque joueur affiche: nom + bouton "Inviter"
- [ ] La liste se met à jour en temps réel quand un joueur se connecte
- [ ] La liste se met à jour en temps réel quand un joueur se déconnecte
- [ ] Maximum 50 joueurs affichés (pagination ou scroll)

**Données de test:**
- Joueurs en ligne: `['Alice', 'Bob', 'Charlie']`
- Joueur actuel: `'Alice'` → ne s'affiche pas dans la liste
- Événement Socket: `getConnectedPlayers()` retourne `{ 'socketId1': 'Bob', 'socketId2': 'Charlie' }`

**Edge cases:**
- [ ] Aucun joueur en ligne → message "Aucun joueur disponible"
- [ ] Connexion/déconnexion d'un joueur → liste mise à jour en < 500ms

---

#### US-H007: Inviter un joueur à jouer
**En tant que** joueur
**Je veux** inviter un autre joueur en cliquant sur son nom
**Pour que** nous puissions jouer ensemble

**Critères d'acceptation:**
- [ ] Clic sur "Inviter" à côté d'un joueur envoie événement Socket `invitePlayer`
- [ ] Le serveur reçoit: `{ inviterId, targetPlayerId }`
- [ ] Le serveur envoie notification à la cible: événement `invitation`
- [ ] Une notification s'affiche chez la cible: "Alice vous invite à jouer"
- [ ] Bouton "Inviter" se désactive temporairement après clic (loading state)

**Données de test:**
- Joueur 1 (Alice): `socketId = 'socket1'`
- Joueur 2 (Bob): `socketId = 'socket2'`
- Socket event: `client.emit('invitePlayer', { targetPlayerId: 'socket2' })`
- Server event: `server.to('socket2').emit('invitation', { inviterId: 'socket1', inviterName: 'Alice' })`

**Edge cases:**
- [ ] Invitation envoyée deux fois rapidement → deuxième requête ignorée
- [ ] Invitation à soi-même → erreur côté serveur, pas d'affichage client
- [ ] Joueur ne se connecte pas pendant 60s → timeout, notification "Invitation expirée"
- [ ] Cible se déconnecte avant de répondre → notification fermée automatiquement

---

#### US-H008: Créer une room
**En tant que** joueur
**Je veux** créer une nouvelle room pour jouer seul ou attendre d'autres joueurs
**Pour que** je puisse lancer une partie

**Critères d'acceptation:**
- [ ] Bouton "Créer une partie" → crée une room avec nom `${username}_Room`
- [ ] Événement Socket `room:create` envoyé au serveur
- [ ] Redirection automatique vers LobbyPage
- [ ] Le joueur devient "hôte" (host) de la room
- [ ] Affichage: "Vous êtes l'hôte" ou "Salle : alice_Room"

**Données de test:**
- Username: `alice`
- Room créée: `alice_Room`
- Socket event: `client.emit('room:create', { roomName: 'alice_Room' })`

**Edge cases:**
- [ ] Création d'une room qui existe déjà → serveur refuse (room existe)
- [ ] Joueur crée 2 rooms rapidement → seulement la première est créée

---

#### US-H009: Rejoindre une room existante
**En tant que** joueur
**Je veux** rejoindre une room existante en saisissant son code/ID
**Pour que** je puisse jouer avec d'autres joueurs

**Critères d'acceptation:**
- [ ] Un champ de saisie permet d'entrer un code de room
- [ ] Clic sur "Rejoindre" envoie événement Socket `joinRoom`
- [ ] Réponse positive → redirection vers LobbyPage avec les autres joueurs
- [ ] Réponse négative (room inexistante) → erreur "Salle non trouvée"
- [ ] Réponse négative (room pleine) → erreur "Salle pleine"

**Données de test:**
- Code de room valide: `alice_Room`
- Code invalide: `nonexistent_room`
- Socket event: `client.emit('joinRoom', { roomName: 'alice_Room' })`

**Edge cases:**
- [ ] Rejoindre la même room 2 fois → seulement une fois
- [ ] Rejoindre une room qui vient d'être supprimée → erreur "Salle non trouvée"
- [ ] Rejoindre une room full → erreur "Salle pleine"

---

## LobbyPage

### Gestion de la Room

#### US-L001: Affichage de la page Lobby
**En tant que** joueur dans une room
**Je veux** voir le lobby avec les informations de la room et des joueurs
**Pour que** je sache qui est avec moi et que je puisse lancer la partie

**Critères d'acceptation:**
- [ ] Affichage du nom de la room (ex: "alice_Room")
- [ ] Affichage de tous les joueurs dans la room avec leurs noms
- [ ] Affichage du joueur hôte (marqué avec un badge "🎮 Hôte" ou équivalent)
- [ ] Affichage du compte à rebours avant démarrage automatique (si applicable)
- [ ] Layout responsive

**Données de test:**
- Room: `alice_Room`
- Joueurs: `['Alice' (hôte), 'Bob', 'Charlie']`
- Affichage attendu: texte "Hôte: Alice"

---

#### US-L002: Affichage des boutons de lancement selon le rôle
**En tant que** hôte d'une room
**Je veux** voir des boutons pour lancer la partie
**Pour que** je puisse commencer le jeu quand je veux

**Critères d'acceptation:**
- [ ] Si 1 seul joueur (hôte) → bouton "Lancer la partie Solo"
- [ ] Si 2+ joueurs → bouton "Lancer la partie Multijoueur (N joueurs)"
- [ ] Les autres joueurs voient un spinner "En attente de l'hôte..."

**Données de test:**
- Cas 1 joueur:
  - Affichage: "Lancer la partie Solo"
- Cas 2+ joueurs:
  - Affichage: "Lancer la partie Multijoueur (2 joueurs)"

**Edge cases:**
- [ ] Hôte sort de la room → premier joueur restant devient hôte et voit les boutons
- [ ] Joueur non-hôte clique sur l'URL de démarrage → erreur "Vous n'êtes pas l'hôte"

---

#### US-L003: Lancer une partie Solo
**En tant que** hôte seul dans une room
**Je veux** cliquer sur "Lancer la partie Solo"
**Pour que** une partie solo commence

**Critères d'acceptation:**
- [ ] Clic sur le bouton envoie événement Socket `startGame`
- [ ] Serveur crée une nouvelle Game en mode solo
- [ ] Serveur génère et envoie la séquence de 200 pièces (`pieces` event)
- [ ] Redirection automatique vers GamePage
- [ ] Chronomètre du jeu démarre (visible sur GamePage)

**Données de test:**
- Socket event: `client.emit('startGame', { roomName: 'alice_Room' })`
- Pieces séquence: `[Piece, Piece, ..., Piece]` (200 pièces)

**Edge cases:**
- [ ] Clic double sur le bouton → une seule partie créée
- [ ] Nouveau joueur arrive pendant la création → rejoint la partie en cours

---

#### US-L004: Lancer une partie Multijoueur
**En tant que** hôte avec 2+ joueurs
**Je veux** cliquer sur "Lancer la partie Multijoueur"
**Pour que** une partie synchronisée commence pour tous les joueurs

**Critères d'acceptation:**
- [ ] Clic sur le bouton envoie événement Socket `startGame`
- [ ] Serveur crée une Game en mode multijoueur
- [ ] Serveur génère la même séquence de 200 pièces pour tous
- [ ] Serveur envoie pièces à TOUS les joueurs
- [ ] Tous les joueurs sont redirigés vers GamePage simultanément
- [ ] Tous les joueurs voient le même chronomètre (synchronisé)

**Données de test:**
- Joueurs: `['Alice', 'Bob', 'Charlie']`
- Pièces reçues par Alice: séquence identique à celle de Bob
- Socket event tous les clients: `server.emit('pieces', { pieces: [...] })`

**Edge cases:**
- [ ] Un joueur ne reçoit pas les pièces → il est placé en mode offline
- [ ] Joueur rejoint après le démarrage → partie rejoint en cours
- [ ] Un joueur se déconnecte avant le démarrage → room reste accessible pour les autres

---

#### US-L005: Quitter une room depuis le Lobby
**En tant que** joueur dans une room
**Je veux** quitter la room et revenir à la liste des joueurs
**Pour que** je puisse rejoindre une autre room ou inviter quelqu'un d'autre

**Critères d'acceptation:**
- [ ] Bouton "Quitter" visible en haut ou bas de la page
- [ ] Clic envoie événement Socket `leaveRoom`
- [ ] Redirection vers HomePage (liste des joueurs)
- [ ] Le joueur est retiré de la liste des joueurs dans la room
- [ ] Autres joueurs reçoivent une notification de départ
- [ ] Si c'était l'hôte → premier joueur restant devient hôte

**Données de test:**
- Socket event: `client.emit('leaveRoom')`
- Avant: joueur dans room
- Après: joueur dans HomePage

**Edge cases:**
- [ ] Hôte quitte → premier joueur devient hôte et voit les boutons
- [ ] Dernier joueur quitte → room est supprimée
- [ ] Quitter pendant le démarrage de la partie → partie démarre sans ce joueur

---

## GamePage

### État initial du jeu

#### US-G001: Affichage du plateau de jeu
**En tant que** joueur
**Je veux** voir mon plateau de Tetris avec la grille 10x20
**Pour que** je puisse jouer

**Critères d'acceptation:**
- [ ] Un plateau de 10 colonnes × 20 lignes est affiché
- [ ] Les blocs vides sont gris clair
- [ ] Les blocs remplis sont de la couleur de la pièce
- [ ] La pièce actuelle tombe du haut
- [ ] Le prochain block (preview) est affiché à côté

**Données de test:**
- Plateau: `10 × 20` cellules
- Couleur vide: `#e0e0e0` ou équivalent
- Pièce I: couleur cyan
- Pièce O: couleur jaune

---

#### US-G002: Affichage de la pièce en cours de chute
**En tant que** joueur
**Je veux** voir la pièce actuelle tomber progressivement
**Pour que** je puisse la positionner et la faire pivoter

**Critères d'acceptation:**
- [ ] La pièce tombe du haut au centre du plateau
- [ ] La pièce tombe d'une ligne tous les 500ms (en normal), 50ms (en soft drop)
- [ ] La pièce est rendue avec sa couleur distinctive
- [ ] La position actuelle est mise à jour en temps réel

**Données de test:**
- Tick normal: 500ms
- Tick soft drop: 50ms
- Pièce spawn position: colonne 3-6 (centré)

---

#### US-G003: Affichage du prochain bloc (Next piece)
**En tant que** joueur
**Je veux** voir la prochaine pièce qui va tomber
**Pour que** je puisse me préparer à la placer

**Critères d'acceptation:**
- [ ] Une fenêtre "Next" affiche la pièce suivante
- [ ] La pièce est affichée de manière centrée dans la fenêtre
- [ ] Le type de la pièce est visible (couleur distinctive)

**Données de test:**
- Next piece affichée: pièce[1] de la séquence
- Position: à côté du plateau principal

---

#### US-G004: Affichage du score
**En tant que** joueur
**Je veux** voir mon score actuel
**Pour que** je sache comment je performes

**Critères d'acceptation:**
- [ ] Un affichage "Score: 0" au démarrage
- [ ] Le score augmente à chaque ligne complétée
- [ ] Ligne simple: +100 points
- [ ] 2 lignes: +300 points
- [ ] 3 lignes: +500 points
- [ ] 4 lignes (Tetris): +800 points

**Données de test:**
- Ligne 1: score += 100
- Ligne 2: score += 300
- Ligne 3: score += 500
- Ligne 4: score += 800

---

#### US-G005: Affichage du chronomètre
**En tant que** joueur
**Je veux** voir le temps écoulé depuis le début de la partie
**Pour que** je sache combien de temps j'ai joué

**Critères d'acceptation:**
- [ ] Un chronomètre affiche "Temps: 00:00"
- [ ] Il augmente chaque seconde
- [ ] Le format est MM:SS ou HH:MM:SS
- [ ] Le chronomètre est synchronisé avec le serveur

**Données de test:**
- Début: 00:00
- Après 10 sec: 00:10
- Après 2 min: 02:00

---

### Contrôles du joueur

#### US-G006: Déplacement à gauche de la pièce
**En tant que** joueur
**Je veux** appuyer sur la flèche gauche pour déplacer la pièce vers la gauche
**Pour que** je puisse la positionner

**Critères d'acceptation:**
- [ ] Touche "Flèche Gauche" ou "A" déplace la pièce d'une colonne à gauche
- [ ] La pièce ne sort pas du plateau (collision avec la bordure)
- [ ] La pièce ne chevauchhe pas les blocs existants (collision avec les blocs)
- [ ] Le mouvement est appliqué instantanément
- [ ] Maintien de la touche → déplacement continu

**Données de test:**
- Position initiale: colonnes 3-6 (I-piece)
- Après Flèche Gauche: colonnes 2-5
- Après 10x Flèche Gauche: colonnes 0-3 (arrêt à la bordure)

**Edge cases:**
- [ ] Déplacement quand la pièce est en bas → pas de déplacement
- [ ] Déplacement dans un bloc existant → pièce reste à sa position

---

#### US-G007: Déplacement à droite de la pièce
**En tant que** joueur
**Je veux** appuyer sur la flèche droite pour déplacer la pièce vers la droite
**Pour que** je puisse la positionner

**Critères d'acceptation:**
- [ ] Touche "Flèche Droite" ou "D" déplace la pièce d'une colonne à droite
- [ ] La pièce ne sort pas du plateau (collision avec la bordure)
- [ ] La pièce ne chevauche pas les blocs existants
- [ ] Maintien de la touche → déplacement continu

**Données de test:**
- Position initiale: colonnes 3-6
- Après Flèche Droite: colonnes 4-7
- Après 10x Flèche Droite: colonnes 9+ (arrêt à la bordure)

---

#### US-G008: Rotation horaire de la pièce
**En tant que** joueur
**Je veux** appuyer sur la flèche haute ou "W" pour faire pivoter la pièce dans le sens horaire
**Pour que** je puisse l'orienter correctement

**Critères d'acceptation:**
- [ ] Touche "Flèche Haute" ou "W" fait pivoter la pièce de 90° horaire
- [ ] La rotation respecte les limites du plateau (collision check)
- [ ] La rotation respecte les blocs existants (collision check)
- [ ] Système de kick-wall : si rotation impossible, essayer positions alternatives
- [ ] Pièce O (carré) ne peut pas être rotée (déjà symétrique)

**Données de test:**
- Pièce I en position horizontale: `[0,0,0,0]` → vertical: `[[0],[0],[0],[0]]`
- Pièce T: chaque rotation est testée
- Pièce O: aucun changement visible

**Edge cases:**
- [ ] Rotation à la bordure → wall kick (décalage de position automatique)
- [ ] Rotation quand bloquée par 3 côtés → impossible, pas de rotation

---

#### US-G009: Soft drop (accélération)
**En tant que** joueur
**Je veux** appuyer sur la flèche bas ou "S" pour accélérer la chute de la pièce
**Pour que** je puisse descendre plus rapidement

**Critères d'acceptation:**
- [ ] Touche "Flèche Bas" ou "S" change le tick de 500ms à 50ms
- [ ] La pièce chute plus rapidement
- [ ] Le score augmente lors du soft drop (1 point par ligne descendue)
- [ ] Relâchement de la touche → retour au tick normal (500ms)

**Données de test:**
- Tick normal: 500ms
- Soft drop tick: 50ms
- Points soft drop: +1 par descente supplémentaire

---

#### US-G010: Hard drop
**En tant que** joueur
**Je veux** appuyer sur la barre d'espace pour faire tomber la pièce instantanément au sol
**Pour que** je puisse placer les pièces plus rapidement

**Critères d'acceptation:**
- [ ] Touche "Espace" fait descendre la pièce jusqu'au sol instantanément
- [ ] La pièce se pose immédiatement (pas de position flottante)
- [ ] Le score augmente de 2 points par ligne descendue en hard drop
- [ ] La prochaine pièce spawn automatiquement

**Données de test:**
- Pièce au sommet → hard drop → position au sol
- Points hard drop: +2 × nombre de lignes

---

#### US-G011: Pause/Reprise du jeu
**En tant que** joueur
**Je veux** appuyer sur "P" ou un bouton Pause pour mettre le jeu en pause
**Pour que** je puisse faire une pause sans perdre

**Critères d'acceptation:**
- [ ] Touche "P" ou clic sur bouton "Pause" gèle le jeu
- [ ] Affichage d'une modale "Jeu en pause" avec bouton "Reprendre"
- [ ] Le plateau est grisé/désaturé
- [ ] Le chronomètre s'arrête
- [ ] La musique s'arrête (si applicable)
- [ ] Clic "Reprendre" → jeu reprend

**Données de test:**
- État avant: jeu en cours
- État pendant pause: pièce en attente, chronomètre arrêté
- État après: jeu reprend avec timing synchronisé

**Edge cases:**
- [ ] Pause quand la pièce est en cours de chute → pas d'action jusqu'à reprise
- [ ] Pause puis quitter → partie abandonnée (voir US-G012)

---

### Détection des collisions et placement

#### US-G012: Détection de la collision avec le sol
**En tant que** système de jeu
**Je veux** détecter quand une pièce atteint le sol
**Pour que** je puisse la placer et générer la suivante

**Critères d'acceptation:**
- [ ] Quand la pièce atteint la ligne 19 (bas du plateau), elle s'arrête
- [ ] La pièce est "locked" et ne peut plus bouger
- [ ] La prochaine pièce spawn avec un délai de 100ms
- [ ] Les cellules de la pièce placée sont marquées comme "remplies"

**Données de test:**
- Pièce position y=19 → collision détectée
- Pièce position y=18 → pas de collision

---

#### US-G013: Détection de la collision avec les blocs existants
**En tant que** système de jeu
**Je veux** détecter quand une pièce chevauche un bloc existant
**Pour que** je puisse l'empêcher de passer au travers

**Critères d'acceptation:**
- [ ] Si une cellule de la pièce overlape une cellule remplie → collision
- [ ] La pièce est arrêtée juste avant la collision
- [ ] La pièce ne peut pas bouger plus bas
- [ ] Placement des blocs effectué

**Données de test:**
- Bloc existant à position (x=5, y=18)
- Pièce tombe en x=5 → arrêt avant collision

---

#### US-G014: Détection de la collision avec les bordures
**En tant que** système de jeu
**Je veux** empêcher une pièce de sortir du plateau sur les côtés
**Pour que** le jeu soit jouable

**Critères d'acceptation:**
- [ ] Pièce ne peut pas avoir de cellule à x < 0 (bordure gauche)
- [ ] Pièce ne peut pas avoir de cellule à x > 9 (bordure droite)
- [ ] Mouvement vers une bordure est arrêté
- [ ] Rotation qui sortirait du plateau est arrêtée (ou utilise wall kick)

**Données de test:**
- Plateau: x ∈ [0, 9]
- Pièce I en vertical: x ∈ [3, 3] (1 colonne)
- Déplacement à x=-1 → arrêté à x=0

---

### Remplissage et suppression de lignes

#### US-G015: Remplissage automatique des lignes complètes
**En tant que** système de jeu
**Je veux** détecter quand une ligne est entièrement remplie
**Pour que** je puisse la supprimer

**Critères d'acceptation:**
- [ ] Après chaque placement, vérifier les lignes remplies
- [ ] Une ligne remplie = 10 cellules remplies horizontalement
- [ ] Lignes remplies sont marquées visuellement (flash, couleur différente)
- [ ] Délai de 200ms avant suppression (animation)

**Données de test:**
- Ligne y=19 avec 10 cellules remplies → détectée comme complète
- Ligne y=19 avec 9 cellules remplies → pas de suppression

---

#### US-G016: Suppression des lignes complètes
**En tant que** système de jeu
**Je veux** supprimer les lignes complètes et compacter le plateau
**Pour que** le jeu continue

**Critères d'acceptation:**
- [ ] Lignes complètes sont supprimées du plateau
- [ ] Blocs au-dessus tombent pour remplir l'espace
- [ ] Animation de drop des blocs (0.3s)
- [ ] Score augmente selon le nombre de lignes

**Données de test:**
- 1 ligne complète: score += 100
- 2 lignes complètes: score += 300
- 3 lignes complètes: score += 500
- 4 lignes complètes: score += 800

**Edge cases:**
- [ ] Suppression de 2 lignes non contiguës → chacune supprimée séparément
- [ ] Suppression de 4 lignes contiguës (Tetris) → bonus 800 points

---

#### US-G017: Calcul du "spectrum" (hauteur du plateau)
**En tant que** système de jeu
**Je veux** calculer la hauteur de chaque colonne après chaque placement
**Pour que** je puisse envoyer les pénalités

**Critères d'acceptation:**
- [ ] Après chaque placement, calculer la hauteur par colonne
- [ ] Hauteur = nombre de cellules remplies depuis le bas
- [ ] Envoyer le "spectrum" à tous les joueurs multijoueur
- [ ] Format: `[h0, h1, h2, ..., h9]` (array de 10 nombres)

**Données de test:**
- Plateau vide: `[0, 0, 0, 0, 0, 0, 0, 0, 0, 0]`
- Plateau avec I-piece au sol: `[0, 0, 0, 1, 1, 1, 1, 0, 0, 0]`

---

### Condition de fin de partie

#### US-G018: Détection du Game Over (placement impossible)
**En tant que** système de jeu
**Je veux** détecter quand une pièce ne peut pas être placée au sommet
**Pour que** je puisse terminer la partie

**Critères d'acceptation:**
- [ ] Quand la prochaine pièce spawn et chevauche un bloc existant → Game Over
- [ ] Affichage d'une modale "Game Over"
- [ ] Affichage du score final
- [ ] Boutons: "Rejouer" (lobby), "Menu Principal" (homePage)

**Données de test:**
- Plateau rempli jusqu'au sommet
- Tentative de spawn nouvelle pièce → Game Over déclenché

**Edge cases:**
- [ ] Game Over en mode solo → modale simple
- [ ] Game Over en mode multijoueur → voir US-G019

---

#### US-G019: Affichage du Game Over en multijoueur
**En tant que** joueur en multijoueur
**Je veux** voir quand je suis éliminé
**Pour que** je sache que j'ai perdu

**Critères d'acceptation:**
- [ ] Quand le plateau est plein → Game Over personnel
- [ ] Événement Socket `playerGameOver` envoyé au serveur
- [ ] Plateau devient "transparent" ou grisé (joueur observateur)
- [ ] Les autres joueurs continuent à jouer
- [ ] Affichage: "Vous êtes éliminé. [Statistiques]"
- [ ] Après le dernier joueur → `gameOver` event avec classement

**Données de test:**
- Socket event: `client.emit('playerGameOver', { roomName })`
- Serveur détecte: 1 joueur restant → partie terminée

**Edge cases:**
- [ ] Multiple joueurs game over simultanément → ordre déterminé par serveur
- [ ] Joueur game over puis quitté → reste dans le classement

---

#### US-G020: Affichage du classement final
**En tant que** joueur
**Je veux** voir le classement final avec tous les joueurs et leurs scores
**Pour que** je sache qui a gagné

**Critères d'acceptation:**
- [ ] Après Game Over du dernier joueur, modale "Résultats"
- [ ] Classement: 1er, 2e, 3e, ... avec scores
- [ ] Format: "🥇 Alice - 1500 points"
- [ ] Affichage du temps de survie de chacun
- [ ] Bouton "Rejouer" → retour lobby
- [ ] Bouton "Menu" → retour home

**Données de test:**
- Joueurs: Alice (1500pts, 5min), Bob (1200pts, 4min), Charlie (900pts, 3min)
- Classement affiché: Alice 1er, Bob 2e, Charlie 3e

---

### Mode Multijoueur - Pénalités

#### US-G021: Envoi du plateau à tous les joueurs (spectre)
**En tant que** joueur
**Je veux** que mon plateau soit visible pour les autres joueurs
**Pour que** j'aie une vue sur leur progression

**Critères d'acceptation:**
- [ ] Après chaque placement, envoyer Socket event `boardUpdate`
- [ ] Envoyer le plateau actuel au serveur
- [ ] Serveur relaie le plateau à tous les autres joueurs
- [ ] Affichage du plateau "lecture seule" pour chaque opponent
- [ ] Mise à jour en temps réel (< 100ms)

**Données de test:**
- Alice envoie: `boardUpdate { roomName, playerId, board }`
- Bob reçoit: plateau d'Alice mis à jour
- Latence < 100ms

---

#### US-G022: Affichage des plateaux des opponents
**En tant que** joueur
**Je veux** voir les plateaux des autres joueurs
**Pour que** je puisse suivre leur progression

**Critères d'acceptation:**
- [ ] À droite (ou bas) du plateau personnel, affichage des autres plateaux
- [ ] Plateau opponent: 10×20, non interactif, read-only
- [ ] Nom du joueur affiché au-dessus
- [ ] Score du joueur affiché en dessous
- [ ] Si opponent game over → plateau grisé + "ÉLIMINÉ"

**Données de test:**
- Layout: mon plateau (gauche), plateaux des autres (droite)
- Affichage: "Alice" (score: 500) au-dessus du plateau Alice
- Plateau Alice: mis à jour en temps réel

---

#### US-G023: Calcul des pénalités pour lignes supprimées
**En tant que** système de jeu
**Je veux** envoyer des lignes de pénalité aux autres joueurs quand j'en supprime
**Pour que** le jeu soit plus difficile

**Critères d'acceptation:**
- [ ] Quand lignes supprimées: calculer nombre de pénalités
- [ ] 1 ligne supprimée → 0 pénalité (pas de penalty single)
- [ ] 2 lignes → 1 pénalité
- [ ] 3 lignes → 2 pénalités
- [ ] 4 lignes (Tetris) → 4 pénalités
- [ ] Envoyer événement Socket `penalty` aux autres joueurs

**Données de test:**
- Suppression 1 ligne: 0 pénalités
- Suppression 2 lignes: 1 pénalité
- Suppression 3 lignes: 2 pénalités
- Suppression 4 lignes: 4 pénalités

**Edge cases:**
- [ ] Suppression rapide (2 placements) → pénalités accumulées

---

#### US-G024: Réception des pénalités (lignes de garbage)
**En tant que** joueur
**Je veux** recevoir des lignes de "garbage" (pénalités) des autres joueurs
**Pour que** le jeu soit plus difficile

**Critères d'acceptation:**
- [ ] Réception event Socket `penalty` avec nombre de lignes
- [ ] Lignes de garbage ajoutées au bas du plateau
- [ ] Garbage: 9 cellules remplies + 1 vide (trou aléatoire)
- [ ] Blocs du plateau remontent avec l'ajout de lignes
- [ ] Animation de "montée" des blocs (0.3s)
- [ ] Vérifier collisions après ajout de garbage

**Données de test:**
- Réception penalty: 1 ligne garbage
- Plateau: ajouter 1 ligne au bas avec trou aléatoire
- Collision possible après ajout → Game Over si débordement

**Edge cases:**
- [ ] Ajout de garbage pendant soft drop → garbage ajouté, pièce continue
- [ ] Ajout de garbage avec trop de lignes → débordement → Game Over

---

#### US-G025: Positionnement du trou dans les lignes de garbage
**En tant que** système de jeu
**Je veux** placer aléatoirement un trou dans chaque ligne de garbage
**Pour que** le jeu soit moins déterministe

**Critères d'acceptation:**
- [ ] Chaque ligne de garbage a exactement 1 trou
- [ ] La position du trou est aléatoire (0-9)
- [ ] Le trou permet au joueur de continuer
- [ ] Chaque ligne peut avoir le trou à position différente

**Données de test:**
- Ligne garbage 1: trou à colonne 3 → `[X, X, X, _, X, X, X, X, X, X]`
- Ligne garbage 2: trou à colonne 7 → `[X, X, X, X, X, X, X, _, X, X]`

---

### Synchronisation & Performance

#### US-G026: Synchronisation des pièces entre joueurs
**En tant que** joueur
**Je veux** que tous les joueurs reçoivent la même séquence de pièces
**Pour que** le jeu soit équitable

**Critères d'acceptation:**
- [ ] Serveur génère 1 séquence de 200 pièces au démarrage
- [ ] Séquence identique envoyée à TOUS les joueurs
- [ ] Chaque joueur suit la même séquence (même index)
- [ ] Après 200 pièces, serveur génère une nouvelle séquence

**Données de test:**
- Pièces joueur 1: `[I, O, T, S, Z, J, L, ...]`
- Pièces joueur 2: `[I, O, T, S, Z, J, L, ...]` (identique)

---

#### US-G027: Synchronisation du chronomètre en multijoueur
**En tant que** joueur
**Je veux** avoir le même chronomètre que les autres joueurs
**Pour que** le jeu soit synchronisé

**Critères d'acceptation:**
- [ ] Serveur envoie le timestamp de démarrage du jeu
- [ ] Chaque client calcule le temps écoulé = maintenant - startTime
- [ ] Tous les clients affichent le même temps
- [ ] Désynchronisation tolérée: < 500ms

**Données de test:**
- StartTime serveur: 1000ms
- Maintenant local: 5500ms
- Temps affiché: 4500ms

---

#### US-G028: Rate limit des Socket events
**En tant que** système
**Je veux** limiter le nombre d'événements par seconde
**Pour que** le serveur n'soit pas surchargé

**Critères d'acceptation:**
- [ ] Événement `boardUpdate`: max 20/sec par joueur
- [ ] Événement `penalty`: max 5/sec par joueur
- [ ] Événement `playerGameOver`: 1 fois
- [ ] Autres events: pas de limite

**Données de test:**
- Envoi 30 boardUpdate en 1 sec → seulement 20 traitées
- Autres: ignorées ou mises en queue

---

## Modales & Composants Globaux

### InvitationModal

#### US-M001: Affichage de la modale d'invitation
**En tant que** joueur invité
**Je veux** voir une modale popup me demandant d'accepter une invitation
**Pour que** je puisse décider si je veux jouer

**Critères d'acceptation:**
- [ ] Modale s'affiche au-dessus du contenu
- [ ] Texte: "Alice vous invite à jouer. Oui / Non"
- [ ] Deux boutons visibles: "Oui" et "Non"
- [ ] Fond dimmé (semi-transparent) derrière la modale
- [ ] Fermeture après 60 secondes (timeout)

**Données de test:**
- Message: "Alice vous invite à jouer"
- Boutons: "Oui", "Non"
- Timeout: 60 secondes

---

#### US-M002: Accepter une invitation
**En tant que** joueur invité
**Je veux** cliquer sur "Oui" pour accepter l'invitation
**Pour que** je rejoigne la room de l'inviteur

**Critères d'acceptation:**
- [ ] Clic sur "Oui" envoie événement Socket `acceptInvitation`
- [ ] Serveur crée room `${inviterName}_Room`
- [ ] Les deux joueurs sont ajoutés à la room
- [ ] Deux joueurs reçoivent événement `invitation:roomReady`
- [ ] Redirection automatique vers LobbyPage

**Données de test:**
- Inviteur: `Alice` (socketId1)
- Invité: `Bob` (socketId2)
- Room créée: `alice_Room`
- Socket event: `client.emit('acceptInvitation', { inviterId: 'socketId1' })`

**Edge cases:**
- [ ] Inviteur s'est déconnecté → erreur "Inviteur hors ligne"
- [ ] Invitation expirant avant acceptation → modale disparaît

---

#### US-M003: Refuser une invitation
**En tant que** joueur invité
**Je veux** cliquer sur "Non" pour refuser l'invitation
**Pour que** je puisse continuer sans jouer

**Critères d'acceptation:**
- [ ] Clic sur "Non" envoie événement Socket `declineInvitation`
- [ ] Modale disparaît
- [ ] Serveur notifie l'inviteur: événement `invitationDeclined`
- [ ] L'inviteur reçoit une notification "Bob a refusé"

**Données de test:**
- Socket event: `client.emit('declineInvitation', { inviterId: 'socketId1' })`
- Inviteur reçoit: `invitationDeclined { invitedPlayerName: 'Bob' }`

---

#### US-M004: Expiration automatique de l'invitation
**En tant que** système
**Je veux** que les invitations expirent après 60 secondes
**Pour que** les joueurs hors ligne ne restent pas bloqués

**Critères d'acceptation:**
- [ ] 60 secondes après envoi de l'invitation
- [ ] Si pas de réponse → modale se ferme automatiquement
- [ ] Serveur nettoie l'invitation
- [ ] Inviteur reçoit notification "Invitation expirée"

**Données de test:**
- Invitation envoyée à 0s
- À 60s: modale disparaît, notification à l'inviteur

---

### GameOverModal

#### US-M005: Affichage de la modale Game Over en solo
**En tant que** joueur en solo
**Je veux** voir mes résultats finaux après Game Over
**Pour que** je puisse connaître mon score

**Critères d'acceptation:**
- [ ] Modale s'affiche avec titre "Partie Terminée"
- [ ] Affichage: Score final, Temps de jeu, Nombre de lignes
- [ ] Boutons: "Rejouer", "Menu Principal"
- [ ] Modale est modale (pas de fermeture par clic extérieur)

**Données de test:**
- Score: 1500
- Temps: 05:30
- Lignes: 20

---

#### US-M006: Rejouer après Game Over
**En tant que** joueur
**Je veux** cliquer sur "Rejouer" pour relancer une partie
**Pour que** j'puisse continuer à jouer

**Critères d'acceptation:**
- [ ] Clic sur "Rejouer" ferme la modale
- [ ] Retour à LobbyPage
- [ ] La room reste accessible si multijoueur
- [ ] En solo: nouvelle room créée automatiquement

**Données de test:**
- Avant: modale Game Over
- Après: LobbyPage

---

#### US-M007: Retour au menu principal après Game Over
**En tant que** joueur
**Je veux** cliquer sur "Menu Principal" pour revenir accueil
**Pour que** je puisse quitter la partie

**Critères d'acceptation:**
- [ ] Clic sur "Menu Principal" ferme la modale
- [ ] Redirection vers HomePage
- [ ] Quitter la room (broadcast départ aux autres)
- [ ] Socket se reconnecte automatiquement

**Données de test:**
- Avant: modale Game Over
- Après: HomePage avec liste joueurs

---

### PauseModal

#### US-M008: Affichage de la modale Pause
**En tant que** joueur
**Je veux** voir une modale quand je mets en pause
**Pour que** je sache que le jeu est pausé

**Critères d'acceptation:**
- [ ] Modale affiche "Jeu en pause"
- [ ] Plateau derrière est grisé/désaturé
- [ ] Bouton "Reprendre" visible
- [ ] Bouton "Quitter" visible
- [ ] Touche "P" ou Escape → ferme la modale

**Données de test:**
- État du plateau: opacity 0.5
- Modale: au centre

---

#### US-M009: Reprendre après pause
**En tant que** joueur
**Je veux** cliquer sur "Reprendre" pour continuer le jeu
**Pour que** le jeu reprenne

**Critères d'acceptation:**
- [ ] Clic sur "Reprendre" ferme la modale
- [ ] Le plateau redevient opaque
- [ ] Chronomètre reprend
- [ ] Game loop reprend
- [ ] Timing synchronisé (pas de saut)

**Données de test:**
- Avant pause: chronomètre à 3:45
- Après pause 10s: chronomètre à 3:55

---

### ErrorModal / Notifications

#### US-M010: Affichage des erreurs de connexion
**En tant que** joueur
**Je veux** voir des erreurs claires quand quelque chose échoue
**Pour que** je puisse corriger le problème

**Critères d'acceptation:**
- [ ] Erreur Socket → notification visible
- [ ] Erreur API → notification visible
- [ ] Message clair et actionnable
- [ ] Bouton "Fermer" ou auto-fermeture après 5s

**Données de test:**
- Erreur: "Impossible de se connecter au serveur"
- Affichage: toast notification rouge en haut à droite

---

#### US-M011: Perte de connexion et reconnexion
**En tant que** joueur
**Je veux** que le jeu se reconnecte automatiquement en cas de perte réseau
**Pour que** je puisse continuer sans intervention

**Critères d'acceptation:**
- [ ] Détection de perte de connexion Socket
- [ ] Affichage message "Reconnexion..."
- [ ] Tentative de reconnexion automatique
- [ ] Reconnexion réussie → message "Reconnecté"
- [ ] Reconnexion échouée après 30s → option "Quitter"

**Données de test:**
- Perte de réseau simulée
- Affichage: "Reconnexion..." (spinner)
- Après reconnexion: jeu reprend

---

## Cas limites & Scénarios spéciaux

### Déconnexions multijoueur

#### US-E001: Déconnexion d'un joueur pendant la partie
**En tant que** joueur
**Je veux** que le jeu continue même si un autre joueur se déconnecte
**Pour que** on puisse finir la partie

**Critères d'acceptation:**
- [ ] Joueur 1 se déconnecte → plateau grisé + "DÉCONNECTÉ"
- [ ] Autres joueurs continuent à jouer
- [ ] Si reconnexion dans 30s → rejoint la partie en cours
- [ ] Après 30s → joueur est marqué comme "ÉLIMINÉ"

**Données de test:**
- Joueur déconnecte à t=2:00
- Plateau de ce joueur: grisé
- Autres joueurs: non affectés

---

#### US-E002: Reconnexion d'un joueur
**En tant que** joueur
**Je veux** pouvoir me reconnecter et reprendre ma partie
**Pour que** je ne perde pas ma progression

**Critères d'acceptation:**
- [ ] Reconnexion dans 30 secondes → rejoint la partie
- [ ] État du plateau restauré (position, lignes, score)
- [ ] Chronomètre continue du moment de déconnexion
- [ ] Pièce en cours identique pour tous

**Données de test:**
- Déconnexion: socket fermé
- Reconnexion: nouveau socket avec même userId
- État restauré: plateau, score, temps

---

### Validations & Sécurité

#### US-E003: Prévention de l'injection XSS dans les usernames
**En tant que** système
**Je veux** échapper les usernames pour éviter les injections
**Pour que** les utilisateurs malveillants ne puissent pas injecter de code

**Critères d'acceptation:**
- [ ] Username `<script>alert('xss')</script>` → échappé
- [ ] Username `<img src=x onerror=alert('xss')>` → échappé
- [ ] Affichage sécurisé dans les listes

**Données de test:**
- Input: `<script>alert('xss')</script>`
- Output: `&lt;script&gt;alert('xss')&lt;/script&gt;` (ou équivalent)

---

#### US-E004: Validation des mouvements côté serveur
**En tant que** système
**Je veux** valider les mouvements au serveur
**Pour que** les utilisateurs ne puissent pas tricher

**Critères d'acceptation:**
- [ ] Serveur vérifie chaque mouvement (gauche, droite, rotation)
- [ ] Mouvement invalide → rejeté
- [ ] Score ne peut qu'augmenter (pas de valeur négative)
- [ ] Placement invalide → ignoré

**Données de test:**
- Mouvement: déplacement en dehors du plateau
- Serveur: rejette, n'actualise pas l'état

---

#### US-E005: Limite de taille des usernames et messages
**En tant que** système
**Je veux** limiter la taille des usernames et messages
**Pour que** la base de données ne soit pas surchargée

**Critères d'acceptation:**
- [ ] Username max 30 caractères
- [ ] Message max 200 caractères
- [ ] Dépassement → erreur ou troncature

**Données de test:**
- Username: `aaaaaa...aaa` (50 chars) → limité à 30
- Accepté: `Alice` (5 chars)

---

## Performance & Stress Tests

#### US-E006: Support de 100+ joueurs en ligne
**En tant que** système
**Je veux** supporter au moins 100 joueurs en ligne
**Pour que** le jeu soit scalable

**Critères d'acceptation:**
- [ ] 100 joueurs en ligne → liste chargée en < 1s
- [ ] Invitations reçues en < 100ms
- [ ] Pas de crash serveur
- [ ] Memory usage < 500MB

**Données de test:**
- Simuler 100 clients connectés
- Mesurer latence, CPU, mémoire

---

#### US-E007: Partie avec 10 joueurs simultanément
**En tant que** système
**Je veux** supporter des parties avec jusqu'à 10 joueurs
**Pour que** les grandes parties soient possibles

**Critères d'acceptation:**
- [ ] 10 joueurs dans la même room
- [ ] Tous reçoivent les pièces identiques
- [ ] Tous voient les plateaux des autres
- [ ] Pénalités distribuées correctement
- [ ] Latence < 200ms pour tous

**Données de test:**
- 10 joueurs → 10 plateaux affichés
- Pénalités testées avec 10 joueurs

---

## Résumé

Ce document couvre **65+ user stories** réparties sur:
- **HomePage**: 9 stories (authentification, lobby)
- **LobbyPage**: 5 stories (gestion de room, lancement)
- **GamePage**: 28 stories (contrôles, collisions, gameplay)
- **Multijoueur**: 8 stories (synchronisation, pénalités)
- **Modales**: 11 stories (invitations, game over, pause)
- **Edge cases & Sécurité**: 7 stories (déconnexion, validation)

**Total: 65+ user stories avec critères d'acceptation détaillés, données de test, et edge cases.**
