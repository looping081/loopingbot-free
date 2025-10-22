# LoopingBot

Bot Discord en français pour gérer commandes, générer factures PDF et suivre le statut.
Factures affichent : **Looping Services — Facturation Discord**

## Commandes (préfixe par défaut `!`)
- `!help` : affiche l'aide
- `!commande <client> <produit>` : enregistre une commande et retourne son ID
- `!facture <id>` : génère une facture PDF pour la commande ID (envoie le PDF en pièce jointe)
- `!etat <id> <en_attente|payé|livré>` : met à jour le statut d'une commande

## Installer et lancer (Windows)
1. Copier `.env.example` en `.env` et remplir `DISCORD_TOKEN`.
2. Ouvrir le dossier dans un terminal.
3. `npm install`
4. `npm start`

## Emplacement des fichiers générés
- `data/commandes.json` : base locale des commandes
- `invoices/` : dossiers contenant les fichiers PDF générés

## Notes de sécurité
- Ne partage jamais ton `DISCORD_TOKEN`.
- Ce projet est un prototype local. Pour un déploiement 24/7, utilise un service comme Render, Railway, ou un VPS.
