import axios from 'axios';

const instanceApi = axios.create({
    baseURL: 'http://127.0.0.1:8000/api'
});

//  intercepteur de REQUÊTE 
instanceApi.interceptors.request.use((config) => {
    const jeton = localStorage.getItem('jeton_acces');
    if (jeton) {
        config.headers.Authorization = `Bearer ${jeton}`;
    }
    return config;
});

instanceApi.interceptors.response.use(
    (response) => {
        // Si la réponse est correcte (200, 201...), on la renvoie simplement
        return response;
    },
    (error) => {
       // 1. On récupère l'URL de la requête qui a échoué
        const urlRequete = error.config.url;

        // 2. Si c'est une erreur 401 ou 403
        if (error.response && (error.response.status === 403 || error.response.status === 401)) {
            
            // CAS A : Si l'erreur vient de la page de CONNEXION
            // On ne fait RIEN, on laisse la page de connexion gérer l'alerte
            if (urlRequete.endsWith('/connexion')) {
                return Promise.reject(error);
            }
            // CAS B : POUR Les autres pages 
        
            localStorage.removeItem('jeton_acces');
            
            // On ne redirige que si on n'est pas déjà sur la racine
            if (window.location.pathname !== '/') {
                window.location.href = '/';
            }
        }
        
        return Promise.reject(error);
    
    }
);

export default instanceApi;