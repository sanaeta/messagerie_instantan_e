import  { useEffect, useState, useCallback, useRef } from 'react';
import instanceApi from '../services/api';

function ListeUtilisateurs({ setUtilisateurConnecte, utilisateurConnecte }) {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [notification, setNotification] = useState('');
  const isFetching = useRef(false);

  const chargerUtilisateurs = useCallback(async () => {
    if (isFetching.current || !localStorage.getItem('jeton_acces')) return; 
    isFetching.current = true;
    try {
      const reponse = await instanceApi.get('/utilisateurs');
      const liste = reponse.data;
      setUtilisateurs(liste);
      const monId = utilisateurConnecte?.id;
      const moiLive = liste.find(u => u.id === monId);
      if (moiLive && moiLive.permission !== utilisateurConnecte.permission) {
        const nouveau = { ...utilisateurConnecte, permission: moiLive.permission };
        setUtilisateurConnecte(nouveau);
        localStorage.setItem('utilisateur', JSON.stringify(nouveau));
      }
    } catch (erreur) { console.log("Erreur", erreur); } finally { isFetching.current = false; }
  }, [utilisateurConnecte, setUtilisateurConnecte]);

  useEffect(() => {
    chargerUtilisateurs();
    const intervalle = setInterval(chargerUtilisateurs, 3000);
    return () => clearInterval(intervalle);
  }, [chargerUtilisateurs]);

  const monId = JSON.parse(localStorage.getItem('utilisateur'))?.id;
  const moiMeme = utilisateurs.find(u => u.id === monId);
  const maPermissionLive = moiMeme ? moiMeme.permission : (utilisateurConnecte?.permission || 3);

  const changerRole = async (id, nouvellePermission) => {
    setUtilisateurs(prev => prev.map(user => user.id === id ? { ...user, permission: nouvellePermission } : user));
    try {
        await instanceApi.post(`/utilisateurs/${id}/changer-permission`, { permission: nouvellePermission });
        setNotification("Rôle mis à jour !");
        setTimeout(() => setNotification(''), 2000);
    } catch { alert("Erreur"); chargerUtilisateurs(); }
  };

  const bannir = async (id) => {
    if (!window.confirm("Bannir cet utilisateur ?")) return;
    try {
      await instanceApi.post(`/bannir/${id}`);
      setUtilisateurs(prev => prev.map(user => user.id === id ? { ...user, banni: true } : user));
    } catch { alert("Action interdite"); }
  };

  const couleurStatut = (statut) => {
    switch (statut) {
      case 'online': return '#00a884';
      case 'away': return '#ffbc38';
      default: return '#8696a0';
    }
  };

  return (
    <div className="p-0">
      <div className="p-3 border-bottom bg-light">
          <h6 className="text-success fw-bold mb-0">Membres du Groupe</h6>
          {notification && <small className="text-primary">{notification}</small>}
      </div>
      <ul className="list-group list-group-flush">
        {utilisateurs.map(u => (
          <li key={u.id} className="list-group-item border-0 py-3" style={{ borderBottom: '1px solid #f2f2f2 !important' }}>
            <div className="d-flex align-items-center">
                <div className="rounded-circle bg-light d-flex justify-content-center align-items-center me-3 border" style={{width:'45px', height:'45px', color:'#8696a0'}}>
                    {u.username[0].toUpperCase()}
                </div>
                <div className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center">
                        <span className="fw-bold text-dark">{u.username} {u.id === monId && "(Moi)"}</span>
                        <span style={{ color: couleurStatut(u.status), fontSize: '0.8rem' }}>● <small className="text-muted text-uppercase" style={{fontSize:'0.6rem'}}>{u.status}</small></span>
                    </div>
                    
                    <div className="d-flex justify-content-between align-items-center mt-1">
                        {maPermissionLive == 1 && u.id !== monId && u.permission != 1 && !u.banni ? (
                            <select className="form-select form-select-sm w-50 border-0 bg-light" style={{fontSize: '0.75rem'}} value={u.permission} onChange={(e) => changerRole(u.id, e.target.value)}>
                                <option value="1">Admin</option>
                                <option value="2">Modo</option>
                                <option value="3">User</option>
                            </select>
                        ) : (
                            <span className="badge rounded-pill" style={{background:'#e9edef', color:'#54656f', fontSize:'0.7rem'}}>
                                {u.permission == 1 ? 'ADMIN' : u.permission == 2 ? 'MODO' : 'USER'}
                            </span>
                        )}

                        {u.banni ? <span className="text-danger fw-bold" style={{fontSize:'0.7rem'}}>Banni</span> : (
                            maPermissionLive <= 2 && u.permission > 2 && (
                                <button className="btn btn-link btn-sm text-danger p-0 text-decoration-none fw-bold" style={{fontSize:'0.75rem'}} onClick={() => bannir(u.id)}>Bannir</button>
                            )
                        )}
                    </div>
                </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ListeUtilisateurs;