/**
* Serveur Backend API Vehicules
*/

// Définir l'emplacement des fichiers bases de données
const VEHICULES_SRC = "./DATA/makes_and_models.json";

// Définir un port
const PORT = 5001;
// ************************************************
// Lancer un serveur express sur un port défini
const fs = require('fs');

// npm install express
const express = require('express');
const app = express();
// Lancement du serveur et attendre
app.listen(
 PORT,
 '172.16.193.1',
 () => {
 console.log('Server API Vehicules is listening on ' + PORT);
 }
);

app.get('/', (req, res) => { // route par défaut
    fs.readFile(VEHICULES_SRC, 'utf8', (err, data) => {
        if (err) {
            console.error('Error during file read:', err);
            res.status(500).send('Server error');
            return; 
        }
        
        // Convertir le JSON en objet JS 
        const vehicules = JSON.parse(data);
        // Envoyer tout le contenu des vehicules en réponse
        res.json(vehicules);
    }
);
});

app.get('/makes', (req, res) => { // route pour obtenir la liste des marques
    fs.readFile(VEHICULES_SRC, 'utf8', (err, data) => {
        if (err) {
            console.error('Error during file read:', err);
            res.status(500).send('Server error');
            return; 
        }
        
        // Convertir le JSON en objet JS 
        const vehicules = JSON.parse(data);
        // Extraire la liste des marques
        const makes = vehicules.map(item => item.make_name);
        // Envoyer la liste des marques en réponse
        res.json(makes);
    }
);
});

app.get('/models/:make', (req, res) => { // route pour obtenir les modèles d'une marque spécifique
    const make = req.params.make;
    fs.readFile(VEHICULES_SRC, 'utf8', (err, data) => {
        if (err) {
            console.error('Error during file read:', err);
            res.status(500).send('Server error');
            return; 
        }
        
        // Convertir le JSON en objet JS
        try {
            const vehicules = JSON.parse(data);
            // Trouver les modèles correspondant à la marque demandée
            // Gère deux formats possibles pour `models` : un tableau ou un objet map { "ModelName": { ... } }
            const models = vehicules
                .filter(item => item.make_name && item.make_name.toLowerCase() === make.toLowerCase())
                .reduce((acc, item) => {
                    const m = item.models;
                    if (Array.isArray(m)) return acc.concat(m);
                    if (m && typeof m === 'object') return acc.concat(Object.values(m));
                    return acc;
                }, []);

            // Envoyer la liste des modèles en réponse
            res.json(models);
        } catch (parseErr) {
            console.error('Error parsing JSON:', parseErr);
            res.status(500).send('Invalid data format');
        }
    }
);
});

app.get('/model/:make/:model', (req, res) => { // route pour obtenir les détails d'un modèle spécifique + styles
    const make = req.params.make;
    const model = req.params.model;

    fs.readFile(VEHICULES_SRC, 'utf8', (err, data) => {
        if (err) {
            console.error('Error during file read:', err);
            res.status(500).send('Server error');
            return; 
        }

        // Convertir le JSON en objet JS
        try {
            const vehicules = JSON.parse(data);

            // Définir une fonction pour extraire le nom du modèle
            const getModelName = (m) => {
                if (!m) return null;
                if (typeof m === 'string') return m.trim().toLowerCase();
                if (typeof m === 'object') return (m.model_name || '').toString().trim().toLowerCase();
                return null;
            };

            // Trouver le modèle correspondant à la marque et au modèle demandés
            // Supporte `models` comme tableau ou comme objet map
            const modelCandidates = vehicules
                .filter(item => item.make_name && item.make_name.toLowerCase() === make.toLowerCase())
                .reduce((acc, item) => {
                    const m = item.models;
                    if (Array.isArray(m)) return acc.concat(m);
                    if (m && typeof m === 'object') return acc.concat(Object.values(m));
                    return acc;
                }, []);

            const modelDetails = modelCandidates.find(m => getModelName(m) === model.toLowerCase());

            if (modelDetails) {
                // Envoyer les détails du modèle en réponse
                res.json(modelDetails);
            } else {
                // Debug utile si toujours introuvable
                console.warn(`Model not found for make="${make}" model="${model}"`);
                res.status(404).send('Model not found');
            }
        } catch (parseErr) {
            console.error('Error parsing JSON:', parseErr);
            res.status(500).send('Invalid data format');
        }
    }
);
});