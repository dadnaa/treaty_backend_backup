const jwt = require("jsonwebtoken");
const SECRET_KEY =process.env.JWT_SECRET; 

const verifyToken = (req, res, next) => {

    const token = req.headers.authorization?.split(" ")[1];
       console.log("token",token);

    if (!token) {
        return res.status(403).json({ message: "Accès refusé. Aucun token fourni." });
    }

    try {
        console.log(jwt.verify(token, SECRET_KEY));
        const decoded = jwt.verify(token, SECRET_KEY);
        req.user = decoded;
      
        next();
    } catch (error) {
        console.log(error);
        return res.status(401).json({ message: "Token invalide ou expiré." });
        
    }
};
exports.verifyDoctor = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1]; // Récupérer le token depuis le header

        if (!token) {
            return res.status(401).json({ error: "Accès refusé. Token manquant." });
        }

        const decoded = jwt.verify(token, SECRET_KEY);

        if (decoded.role !== "doctor") {
            return res.status(403).json({ error: "Accès interdit. Réservé aux docteurs." });
        }

        req.user = decoded; // Ajouter les infos du user au `req`
        next(); // Passer à la fonction suivante
    } catch (error) {
        res.status(401).json({ error: "Token invalide ou expiré." });
    }
};
module.exports = {verifyToken};