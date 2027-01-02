# Référentiel écoles et spécialités — format CSV

Ce document décrit le fichier CSV source et les règles appliquées par l'import
du référentiel (story ST-13, sous-tâches ST-62 et ST-63).

## Emplacement du fichier

Le fichier est versionné dans le dépôt :

```text
data/referentiel_ecoles.csv
```

Il est encodé en UTF-8, avec une ligne d'en-tête, séparé par des virgules.

## Colonnes

| Colonne | Obligatoire | Description | Exemple |
| --- | --- | --- | --- |
| `school_name` | oui | Nom de l'école | `ESI Alger` |
| `city` | oui | Ville de l'école | `Alger` |
| `specialty` | oui | Spécialité proposée par l'école | `Informatique` |

Une ligne représente **une spécialité d'une école**. Une école avec trois
spécialités occupe donc trois lignes (son nom et sa ville sont répétés).

```csv
school_name,city,specialty
ESI Alger,Alger,Informatique
ESI Alger,Alger,Réseaux et sécurité
ESI Alger,Alger,Systèmes d'information
USTHB,Bab Ezzouar,Informatique
USTHB,Bab Ezzouar,Génie logiciel
ENP,El Harrach,Génie électrique
```

## Normalisation

Avant toute insertion, chaque champ texte est nettoyé :

1. suppression des espaces au début et à la fin (`trim`) ;
2. regroupement des espaces multiples en un seul espace ;
3. comparaison en minuscules (casse ignorée) pour détecter les doublons.

Exemple : `"  ESI   ALGER "` et `"esi alger"` désignent la même école.

- Une école est unique sur le couple `(school_name, city)` normalisé.
- Une spécialité est unique sur le couple `(school_id, specialty)` normalisé.

## Lignes invalides

Une ligne est ignorée (sans arrêter l'import) si :

- le nombre de colonnes est incorrect ou vide ;
- `school_name`, `city` ou `specialty` est vide après nettoyage ;
- la ligne est un doublon exact ou normalisé d'une ligne déjà traitée.

Chaque ligne ignorée est signalée dans le rapport d'import (numéro de ligne et
raison). Les lignes valides sont importées.

## Idempotence

Relancer l'import sur le même fichier ne crée aucun doublon : les écoles et
spécialités déjà présentes sont mises à jour ou ignorées, et le rapport indique
`0` nouvelle école et `0` nouvelle spécialité au second passage.

## Commande d'import

À adapter au point d'entrée fourni par ST-62, par exemple depuis `backend/` :

```bash
python -m app.scripts.import_referentiel ../data/referentiel_ecoles.csv
```

Le script affiche un rapport : lignes lues, écoles créées, spécialités créées,
doublons ignorés, lignes invalides avec leur numéro.

## Endpoints de lecture

### `GET /api/schools`

Retourne la liste des écoles, triée par nom :

```json
[
  { "id": 1, "name": "ENP", "city": "El Harrach" },
  { "id": 2, "name": "ESI Alger", "city": "Alger" }
]
```

### `GET /api/specialties`

Retourne la liste des spécialités, avec le lien vers leur école :

```json
[
  { "id": 1, "school_id": 2, "name": "Informatique" },
  { "id": 2, "school_id": 2, "name": "Réseaux et sécurité" }
]
```

Un filtre optionnel `?school_id=<id>` peut restreindre la liste à une école.

## Tables concernées

- `schools(id, name, city)` — index unique sur `(LOWER(BTRIM(name)), LOWER(BTRIM(city)))`.
- `specialties(id, school_id, name)` — clé étrangère vers `schools(id)`,
  index unique sur `(school_id, LOWER(BTRIM(name)))`.
