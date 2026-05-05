import { useState, useEffect } from 'react';
import PageConnexion from './vues/PageConnexion';
import EspaceDiscussion from './vues/EspaceDiscussion';
import instanceApi from './services/api';

function App() {
    const [utilisateurConnecte, setUtilisateurConnecte] = useState(null);
    const [chargement, setChargement] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('jeton_acces');
        if(token) {
            instanceApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            instanceApi.get('/utilisateur')
                .then((reponse) => setUtilisateurConnecte(reponse.data.utilisateur))
                .catch(() => localStorage.removeItem('jeton_acces'))
                .finally(() => setChargement(false));
        } else {
            setChargement(false);
        }
    }, []);

    if(chargement) return (
        <div className="d-flex justify-content-center align-items-center vh-100" style={{backgroundColor: '#f8f9fa'}}>
            <div className="spinner-border" style={{color: '#4e73df'}} role="status"></div>
        </div>
    );

    return (
        <div style={{ backgroundColor: '#f4f7f6', minHeight: '100vh' }}>
            {utilisateurConnecte ? (
                <EspaceDiscussion
                    utilisateur={utilisateurConnecte}
                    setUtilisateurConnecte={setUtilisateurConnecte}
                />
            ) : (
                <PageConnexion auSuccesConnexion={setUtilisateurConnecte} />
            )}
        </div>
    );
}

export default App;