# Neobyte EXPO 3D — expo3d.neobyte.fr

Le voyage FABRIKQ en 3D : une scène interactive (Three.js) avec NeoBee, et un escape game en épisodes.

**En ligne :** https://expo3d.neobyte.fr · **Version 2D :** [neobyte-expo](https://github.com/neobyte-nq/neobyte-expo)

## Captures

| Voyage FABRIKQ en 3D | Escape game — épisodes |
|---|---|
| ![Scène 3D](docs/captures/index.jpg) | ![Escape](docs/captures/escape.jpg) |

## Structure
- `index.html`, `main.js` — la scène 3D principale
- `1-design/`, `2-miscare/`, `3-interactie/` — décor, mouvement, interaction (textes, sons, NeoBee)
- `escape/` — l'escape game (épisode 1 : la salle des archives, épisode 2 : la salle des machines)
- `lib/` — bibliothèques open-source incluses localement (aucun appel externe)

## Fonctionnement
- Site statique, sans cookies. Servi par les serveurs de Neobyte ; ce dépôt garde le code.
- Pour l'essayer localement : lancer un serveur web dans le dossier, puis ouvrir `index.html` (WebGL nécessaire).

## Contribuer
Problème ou idée : ouvrez une *issue* (modèles « Problème » et « Idée »).

---
© Neobyte Construction FR, Toulouse · https://www.neobyte.fr
