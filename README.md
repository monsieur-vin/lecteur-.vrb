# 🌱 Un pas après l'autre

Une application web douce et bienveillante pour accompagner les personnes qui
traversent l'après d'une tentative de suicide : reprendre goût à la vie, se
déculpabiliser, et se construire un filet de sécurité — un pas à la fois.

> **Ceci n'est pas un dispositif médical.** Cette application est un soutien, pas
> un traitement, et ne remplace ni un·e proche de confiance, ni un·e soignant·e.

## ⚠️ Besoin d'aide maintenant ?

Si toi ou une personne proche pensez à vous faire du mal :

- **3114** — Numéro national de prévention du suicide (France). Gratuit, confidentiel, **24h/24, 7j/7**.
- **15** — SAMU (urgence vitale) · **112** — urgence européenne · **114** — urgence par SMS.
- **SOS Amitié** — 09 72 39 40 50.

Hors de France : cherche « ligne prévention suicide » + ton pays, ou compose ton
numéro d'urgence local.

## Ce que propose l'application

- **Accueil** — un accueil chaleureux et un check-in d'humeur bienveillant.
- **Respirer** — un exercice de respiration guidée animé (4-7-8, respiration
  carrée, 5-5) et un ancrage par les 5 sens pour les moments de crise.
- **Se déculpabiliser** — des messages d'auto-compassion, et un outil pour
  recadrer les pensées qui accusent.
- **Mes raisons** — un espace personnel pour noter ses attaches à la vie et
  s'écrire un mot à relire dans les moments durs.
- **Petits pas** — pour célébrer les toutes petites victoires du quotidien.
- **Plan de sécurité** — signaux d'alerte, stratégies d'apaisement, personnes et
  professionnel·les à contacter, à remplir à l'avance (imprimable).
- **Ressources** — lignes d'écoute et pistes de suivi (dont VigilanS, CMP).

## Vie privée

**Toutes les données restent sur ton appareil** (via le `localStorage` du
navigateur). Rien n'est envoyé sur un serveur, il n'y a aucun compte, aucun
traqueur. Un bouton « Effacer mes données » permet de tout supprimer à tout
moment.

## Utilisation

Aucune installation, aucune dépendance. Ouvre simplement `index.html` dans un
navigateur, ou sers le dossier :

```bash
# avec Python
python3 -m http.server 8000
# puis ouvre http://localhost:8000
```

## Structure

```
index.html      # structure et contenu
css/styles.css  # mise en forme (thème clair et sombre, responsive)
js/app.js       # interactions, stockage local
```

## Note sur le contenu

Les textes ont été rédigés avec soin dans un esprit d'auto-compassion et de
sécurité (accès permanent aux numéros d'urgence, absence de contenu culpabilisant
ou déclencheur). Ils gagneraient à être relus par des professionnel·les de la
santé mentale ou des associations de prévention avant tout usage réel auprès de
personnes concernées.
