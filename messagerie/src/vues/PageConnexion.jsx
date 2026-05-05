import React, { useState } from 'react';
import instanceApi from '../services/api';

function PageConnexion({ auSuccesConnexion }) {
    const [nomUtilisateur, setNomUtilisateur] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [erreur, setErreur] = useState('');
    const [enChargement, setEnChargement] = useState(false);

    const gererSoumission = async (evenement) => {
        evenement.preventDefault();
        setEnChargement(true);
        try {
            const reponse = await instanceApi.post('/connexion', {
                nom_utilisateur: nomUtilisateur,
                password: motDePasse
            });
           // On stocke le jeton ET l'objet utilisateur (rôle, id) dans le navigateur pour ne pas les perdre au rafraîchissement
            localStorage.setItem('jeton_acces', reponse.data.jeton_acces);
            localStorage.setItem('utilisateur', JSON.stringify(reponse.data.utilisateur));
            auSuccesConnexion(reponse.data.utilisateur);
        } catch (erreur) {
            if (erreur.response && erreur.response.data && erreur.response.data.message) {
                setErreur(erreur.response.data.message);
            } else {
                alert("Erreur de connexion.");
            }
        } finally {
            setEnChargement(false);
        }
    };

    return (
        <div className="vw-100 vh-100 d-flex justify-content-center align-items-center" 
             style={{ background: '#f0f2f5', position: 'fixed', top:0, left:0 }}>
           
            <div style={{ position: 'absolute', top: 0, width: '100%', height: '200px', background: '#00a884', zIndex: -1 }}></div>
            
            <div className="card shadow border-0" style={{ width: '450px', borderRadius: '3px' }}>
                <div className="card-body p-5">
                    <div className="text-center mb-4">
                        <h4 className="fw-light text-uppercase" style={{ color: '#41525d', letterSpacing: '1px' }}>Messagerie Instantanée</h4>
                    </div>
                    <form onSubmit={gererSoumission}>
                        <div className="mb-3">
                            <label className="small text-muted mb-1">Pseudo</label>
                            <input type="text" className="form-control border-0 border-bottom rounded-0 px-0" value={nomUtilisateur} onChange={(e) => setNomUtilisateur(e.target.value)} style={{ boxShadow: 'none' }} />
                        </div>
                        <div className="mb-5">
                            <label className="small text-muted mb-1">Mot De Passe</label>
                            <input type="password" className="form-control border-0 border-bottom rounded-0 px-0" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} style={{ boxShadow: 'none' }} />
                        </div>
                        <button type="submit" disabled={enChargement} className="btn w-100 text-white fw-bold py-2" style={{ background: '#00a884', borderRadius: '3px' }}>
                            {enChargement ? "Connexion..." : "Se Connecter"}
                        </button>
                    </form><br/>
                    {erreur && <div className="text-danger mt-3 small text-center">{erreur}</div>}
                </div>
            </div>
        </div>
    );
}

export default PageConnexion;