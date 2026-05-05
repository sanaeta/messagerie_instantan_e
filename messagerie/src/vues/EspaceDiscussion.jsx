import React, { useState, useEffect, useCallback, useRef } from 'react';
import ListeUtilisateurs from '../composants/ListeUtilisateurs';
import instanceApi from '../services/api';

function EspaceDiscussion({ utilisateur, setUtilisateurConnecte }) {
  const [messages, setMessages] = useState([]);
  const [nouveauMessage, setNouveauMessage] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const isFetching = useRef(false);

  // Mettre à jour l'activité de l'utilisateur toutes les 30 secondes
  const pingActivite = useCallback(async () => {
    try {
      await instanceApi.post('/ping-activite');
    } catch (erreur) {
      console.error('Erreur ping activité:', erreur);
    }
  }, []);


  const deconnexion = async () => {
    try {
      await instanceApi.post('/deconnexion');       // envoie le token automatiquement
    } catch (erreur) {
      console.error('Erreur déconnexion', erreur);
    } finally {
      localStorage.clear();
      setUtilisateurConnecte(null);
    }
  };
  const fetchMessages = useCallback(async () => {
    const jeton = localStorage.getItem('jeton_acces');
    if (!jeton || isFetching.current) return;
    isFetching.current = true;
    try {
      const reponse = await instanceApi.get('/messages');
      setMessages(reponse.data);
    } catch (erreur) {
      if (erreur.response && (erreur.response.status === 401 || erreur.response.status === 403)) {
        localStorage.clear();
        setUtilisateurConnecte(null); 
      }
    } finally { isFetching.current = false; }
  }, [setUtilisateurConnecte]);

  useEffect(() => {
    if (!utilisateur) return;
    
    // Récupérer les messages immédiatement
    fetchMessages(); 
    const intervalleFetch = setInterval(() => {
      if (!envoiEnCours) { fetchMessages(); }
    }, 3000);

    // Ping d'activité toutes les 30 secondes
    const intervalleActivite = setInterval(() => {
      pingActivite();
    }, 30000);

    return () => {
      clearInterval(intervalleFetch);
      clearInterval(intervalleActivite);
    };
  }, [fetchMessages, utilisateur, envoiEnCours, pingActivite]);

  const envoyerMessage = async () => {
    if (!nouveauMessage.trim() || envoiEnCours) return;
    setEnvoiEnCours(true);
    const temp = { nom: utilisateur.username, texte: nouveauMessage, created_at: '...', id: Date.now() };
    setMessages(prev => [...prev, temp]);
    setNouveauMessage('');
    try {
      await instanceApi.post('/messages', { texte: temp.texte });
      await fetchMessages(); 
    } catch (erreur) { console.log('Erreur envoi:', erreur); } finally {
      setEnvoiEnCours(false);
    }
  };

  return (
    <div className="vw-100 vh-100 d-flex flex-column overflow-hidden" style={{ background: '#f0f2f5' }}>
      
      <div className="d-flex justify-content-between align-items-center px-4 py-2" style={{ background: '#ededed', borderBottom: '1px solid #ddd' }}>
        <div className="d-flex align-items-center">
            <div className="rounded-circle bg-secondary text-white d-flex justify-content-center align-items-center me-3" style={{width:'40px', height:'40px'}}>
                {utilisateur.username[0].toUpperCase()}
            </div>
            <h6 className="mb-0 fw-bold" style={{ color: '#41525d' }}>Discussion ({utilisateur.username})</h6>
        </div>
        <button className="btn btn-sm btn-danger px-3 shadow-sm"  onClick={deconnexion}>
          Déconnexion
        </button>
      </div>

      <div className="d-flex flex-grow-1 overflow-hidden">
        <div className="h-100 border-end bg-white" style={{ width: '40%', minWidth:'350px' }}>
          <div className="h-100 overflow-auto">
            <ListeUtilisateurs setUtilisateurConnecte={setUtilisateurConnecte} utilisateurConnecte={utilisateur} />
          </div>
        </div>

        <div className="h-100 d-flex flex-column" style={{ width: '60%', backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundSize: 'contain' }}>
          
          <div className="flex-grow-1 p-4 overflow-auto d-flex flex-column">
            {messages.map((msg) => {
              const isMe = msg.nom === utilisateur.username;
              return (
                <div key={msg.id} className={`mb-2 d-flex flex-column ${isMe ? 'align-items-end' : 'align-items-start'}`}>
                  <div className={`p-2 shadow-sm`} 
                       style={{ 
                          maxWidth: '75%', 
                          borderRadius: '8px', 
                          backgroundColor: isMe ? '#dcf8c6' : '#ffffff',
                          color: '#111b21',
                          fontSize: '0.95rem',
                          position: 'relative'
                       }}>
                    {!isMe && <strong className="d-block small text-success mb-1" style={{fontSize:'0.75rem'}}>{msg.nom}</strong>}
                    {msg.texte}
                    <div className="text-end" style={{ fontSize: '0.65rem', color: '#667781', marginTop: '4px' }}>{msg.created_at}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-2" style={{ background: '#f0f2f5' }}>
            <div className="d-flex align-items-center bg-white rounded-pill px-3 py-1 shadow-sm">
                <input type="text" className="form-control border-0 bg-transparent py-2" placeholder="Écrire un message..." value={nouveauMessage} onChange={(e) => setNouveauMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && envoyerMessage()} style={{ boxShadow: 'none' }} />
                <button className="btn p-1 text-success fw-bold ms-2" onClick={envoyerMessage} disabled={envoiEnCours}>
                   <svg viewBox="0 0 24 24" height="24" width="24"><path fill="currentColor" d="M1.101 21.757L23.8 12.028 1.101 2.3l.011 7.912 13.623 1.816-13.623 1.817-.011 7.912z"></path></svg>
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EspaceDiscussion;

