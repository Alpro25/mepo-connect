import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  ShieldCheck,
  LogOut,
  Search,
  MapPin,
  Phone,
  Edit3,
  Trash2,
  Printer,
  Download,
  Plus,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Navigation,
  X,
  Menu,
  Lock,
  Mail,
  Sparkles,
  Eye,
  UserCog,
  Save
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';

// ==========================================
// INITIALISATION FIREBASE (PRODUCTION MEPO-CI)
// ==========================================
const firebaseConfig = {
  apiKey: 'AIzaSyAdDpx2hJh_xSh9XMubyJRe81d8r9WtRwA',
  authDomain: 'mepo-3f6c4.firebaseapp.com',
  projectId: 'mepo-3f6c4',
  storageBucket: 'mepo-3f6c4.firebasestorage.app',
  messagingSenderId: '721941951513',
  appId: '1:721941951513:web:97ffd59dea353bcc626688',
  measurementId: 'G-H2CCSXNN8S'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const IS_DEMO_MODE = false;
const appId = 'mepo-connect-ci';

const getNpCollectionRef = () => (db ? collection(db, 'artifacts', appId, 'public', 'data', 'nouvelles_personnes') : null);
const getUsersCollectionRef = () => (db ? collection(db, 'artifacts', appId, 'public', 'data', 'comptes_utilisateurs') : null);
const getFamiliesCollectionRef = () => (db ? collection(db, 'artifacts', appId, 'public', 'data', 'familles_referentes') : null);

// ==========================================
// 4 FAMILLES DÉFINITIVES MEPO-CI & COMPTES
// ==========================================
const DEFAULT_FAMILIES = [
  { id: 'famille-1', name: 'Famille 1', fullName: 'Famille 1 — Éphraïm', referent: 'Jean DEKA', phone: '07 07 95 54 22', color: '#1B365D' },
  { id: 'famille-2', name: 'Famille 2', fullName: 'Famille 2 — Porte ouverte', referent: 'Sylvie TOGBE', phone: '05 04 87 29 57', color: '#2B5B84' },
  { id: 'famille-3', name: 'Famille 3', fullName: 'Famille 3 — Braves Missionnaires', referent: 'Véronique BROU', phone: '07 79 66 07 16', color: '#C8963E' },
  { id: 'famille-4', name: 'Famille 4', fullName: 'Famille 4 — Fils révélés', referent: 'Marie Ange KOFFI', phone: '07 88 18 84 32', color: '#059669' }
];

const DEFAULT_ACCOUNTS = [
  { id: 'admin-1', email: 'admin@mepo-ci.org', name: 'Administrateur Général', role: 'admin', familyId: null, phone: '07 00 00 01 01', active: true },
  { id: 'pasteur-1', email: 'pasteur@mepo-ci.org', name: 'Pasteur Principal', role: 'pasteur', familyId: null, phone: '07 00 00 02 02', active: true },
  { id: 'ref-1', email: 'ephraim@mepo-ci.org', name: 'Jean DEKA', role: 'referent', familyId: 'famille-1', phone: '07 07 95 54 22', active: true },
  { id: 'ref-2', email: 'porteouverte@mepo-ci.org', name: 'Sylvie TOGBE', role: 'referent', familyId: 'famille-2', phone: '05 04 87 29 57', active: true },
  { id: 'ref-3', email: 'braves@mepo-ci.org', name: 'Véronique BROU', role: 'referent', familyId: 'famille-3', phone: '07 79 66 07 16', active: true },
  { id: 'ref-4', email: 'filsreveles@mepo-ci.org', name: 'Marie Ange KOFFI', role: 'referent', familyId: 'famille-4', phone: '07 88 18 84 32', active: true }
];

const SAMPLE_NPS = [
  {
    id: 'sample-1',
    identite: {
      nomPrenoms: 'Koffi Amenan Clarisse',
      situationMatrimoniale: 'Célibataire',
      nombreEnfants: 0,
      communauteAnterieure: true,
      nomCommunaute: 'Église Protestante de Marcory',
      converti: true,
      baptise: false,
      situationProfessionnelle: 'Comptable stagiaire'
    },
    localisation: {
      quartierDomicile: 'Adjouffou, Carrefour Pharmacie, rue pavée à gauche',
      coordonneesGPS: '5.2612, -3.9481',
      telephonePrincipal: '07 45 12 89 00',
      telephoneSecondaire: '07 45 12 89 00',
      enLocation: true,
      chezParents: false,
      typeDomus: 'Studio'
    },
    referent: {
      familleId: 'famille-1',
      familleNom: 'Famille 1 — Éphraïm',
      nomReferent: 'Jean DEKA',
      contactReferent: '07 07 95 54 22',
      nomInvitePar: 'Sœur Ahou Béatrice',
      contactInvitePar: '05 11 22 33 44',
      datePremiereVisite: '2026-12-20',
      dateAttribution: '2026-12-20'
    },
    divers: {
      statut: 'En suivi',
      notes: [
        { id: 'n1', texte: 'Accueil chaleureux lors du culte dominical.', auteur: 'Jean DEKA', date: '2026-12-20T12:30:00Z' }
      ]
    },
    meta: { createdAt: '2026-12-20T12:00:00Z', updatedAt: '2026-12-23T18:15:00Z', updatedBy: 'Jean DEKA', createdByUid: 'demo-ref-1', createdByEmail: 'ephraim@mepo-ci.org', createdByRole: 'admin' }
  }
];

const STATUS_STYLES = {
  'Non attribuée': 'bg-slate-100 text-slate-700 border-slate-300',
  'À contacter': 'bg-amber-50 text-amber-800 border-amber-200',
  'En suivi': 'bg-blue-50 text-blue-800 border-blue-200',
  'Intégré': 'bg-emerald-50 text-emerald-800 border-emerald-200'
};

const ROLE_LABELS = {
  admin: 'Administrateur général',
  pasteur: 'Pasteur (Lecture seule)',
  referent: 'Référent / Resp. famille'
};

const EMPTY_FORM = {
  identite: {
    nomPrenoms: '',
    situationMatrimoniale: 'Célibataire',
    nombreEnfants: 0,
    communauteAnterieure: false,
    nomCommunaute: '',
    converti: false,
    baptise: false,
    situationProfessionnelle: ''
  },
  localisation: {
    quartierDomicile: '',
    coordonneesGPS: '',
    telephonePrincipal: '',
    telephoneSecondaire: '',
    enLocation: false,
    chezParents: false,
    typeDomus: 'Entrée-couché'
  },
  referent: {
    familleId: '',
    familleNom: 'Non attribuée',
    nomReferent: "En attente d'attribution",
    contactReferent: '',
    nomInvitePar: '',
    contactInvitePar: '',
    datePremiereVisite: new Date().toISOString().split('T')[0],
    dateAttribution: ''
  },
  divers: {
    statut: 'Non attribuée',
    notes: []
  }
};

function MepoLogo({ className = 'w-10 h-10' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <rect width="64" height="64" rx="16" fill="#C8963E" />
      <path
        d="M32 10L15 17.5V30.5C15 41.8 22.2 51.8 32 55C41.8 51.8 49 41.8 49 30.5V17.5L32 10Z"
        fill="#1B365D"
        stroke="white"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="30" r="8" stroke="#C8963E" strokeWidth="2.5" />
      <path d="M32 20L34.5 27.5L42 30L34.5 32.5L32 40L29.5 32.5L22 30L29.5 27.5L32 20Z" fill="#FFFFFF" />
    </svg>
  );
}

const formatDateFR = (dateStr) => {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
};

const formatDateTimeFR = (dateStr) => {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return dateStr;
  }
};

const exportToCSV = (list) => {
  const headers = [
    'Nom et Prénoms', 'Situation Matrimoniale', 'Nombre Enfants', 'Communauté Antérieure',
    'Converti', 'Baptisé', 'Situation Professionnelle', 'Quartier & Domicile', 'GPS',
    'Téléphone Principal', 'Secondaire / WhatsApp', 'En Location', 'Chez Parents',
    'Type Domus', 'Famille Attribuée', 'Responsable Référent', 'Contact Référent',
    'Invité Par', 'Date 1ère Visite', 'Date Attribution', 'Statut Suivi'
  ];

  const rows = list.map((np) => [
    np.identite?.nomPrenoms || '',
    np.identite?.situationMatrimoniale || '',
    np.identite?.nombreEnfants ?? 0,
    np.identite?.communauteAnterieure ? `Oui (${np.identite?.nomCommunaute || ''})` : 'Non',
    np.identite?.converti ? 'Oui' : 'Non',
    np.identite?.baptise ? 'Oui' : 'Non',
    np.identite?.situationProfessionnelle || '',
    (np.localisation?.quartierDomicile || '').replace(/,/g, ' '),
    (np.localisation?.coordonneesGPS || '').replace(/,/g, ' '),
    np.localisation?.telephonePrincipal || '',
    np.localisation?.telephoneSecondaire || '',
    np.localisation?.enLocation ? 'Oui' : 'Non',
    np.localisation?.chezParents ? 'Oui' : 'Non',
    np.localisation?.typeDomus || '',
    np.referent?.familleNom || 'Non attribuée',
    np.referent?.nomReferent || '',
    np.referent?.contactReferent || '',
    np.referent?.nomInvitePar || '',
    np.referent?.datePremiereVisite || '',
    np.referent?.dateAttribution || '',
    np.divers?.statut || ''
  ]);

  const csvContent =
    'data:text/csv;charset=utf-8,\uFEFF' +
    [headers.join(';'), ...rows.map((e) => e.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';'))].join('\n');

  const link = document.createElement('a');
  link.setAttribute('href', encodeURI(csvContent));
  link.setAttribute('download', `MEPO_Connect_NP_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authReady, setAuthReady] = useState(IS_DEMO_MODE);
  const [activeProfile, setActiveProfile] = useState(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [npList, setNpList] = useState(IS_DEMO_MODE ? SAMPLE_NPS : []);
  const [families, setFamilies] = useState(DEFAULT_FAMILIES);
  const [accounts, setAccounts] = useState(IS_DEMO_MODE ? DEFAULT_ACCOUNTS : []);
  const [dataLoading, setDataLoading] = useState(!IS_DEMO_MODE);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedNp, setSelectedNp] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [newNoteText, setNewNoteText] = useState('');
  const [toast, setToast] = useState(null);
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState(null);

  const [accountForm, setAccountForm] = useState({
    id: null,
    uid: '',
    name: '',
    email: '',
    role: 'referent',
    familyId: 'famille-1',
    phone: '',
    active: true
  });
  const [showAccountModal, setShowAccountModal] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterFamily, setFilterFamily] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const resolveUserProfile = async (user) => {
    if (!db || !user) return null;

    const directRef = doc(getUsersCollectionRef(), user.uid);
    const directSnap = await getDoc(directRef);
    if (directSnap.exists()) {
      const data = directSnap.data();
      if (data.active === false) return null;
      return { id: directSnap.id, ...data };
    }

    const q = query(getUsersCollectionRef(), where('email', '==', (user.email || '').toLowerCase()));
    const snap = await new Promise((resolve, reject) => {
      const unsub = onSnapshot(q, (res) => { unsub(); resolve(res); }, reject);
    });
    if (!snap.empty) {
      const docSnap = snap.docs[0];
      const data = docSnap.data();
      if (data.active === false) return null;
      return { id: docSnap.id, ...data };
    }

    return null;
  };

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setActiveProfile(null);
        setAuthReady(true);
        return;
      }
      try {
        const profile = await resolveUserProfile(user);
        if (!profile) {
          setLoginError("Votre compte n'est pas habilité ou a été désactivé. Contactez l'administrateur.");
          await signOut(auth);
          setActiveProfile(null);
        } else {
          setActiveProfile(profile);
        }
      } catch (err) {
        console.error('Erreur chargement profil:', err);
        setLoginError('Impossible de vérifier vos droits d’accès.');
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!db || !firebaseUser || !activeProfile) return;

    const isStaff = activeProfile.role === 'admin' || activeProfile.role === 'pasteur';
    const npQuery = isStaff
      ? getNpCollectionRef()
      : query(getNpCollectionRef(), where('referent.familleId', '==', activeProfile.familyId || '__none__'));

    const unsubNp = onSnapshot(
      npQuery,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => new Date(b.meta?.updatedAt || 0) - new Date(a.meta?.updatedAt || 0));
        setNpList(items);
        setDataLoading(false);
        setSelectedNp((prev) => (prev ? items.find((i) => i.id === prev.id) || null : null));
      },
      (err) => {
        console.error('Erreur lecture NP:', err);
        showToast('Accès refusé ou erreur de lecture Firestore.', 'error');
        setDataLoading(false);
      }
    );

    const unsubFam = onSnapshot(
      getFamiliesCollectionRef(),
      (snapshot) => {
        if (!snapshot.empty) {
          setFamilies(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => console.error('Erreur lecture familles:', err)
    );

    let unsubUsers = () => {};
    if (activeProfile.role === 'admin') {
      unsubUsers = onSnapshot(
        getUsersCollectionRef(),
        (snapshot) => {
          setAccounts(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        (err) => console.error('Erreur lecture comptes:', err)
      );
    }

    return () => {
      unsubNp();
      unsubFam();
      unsubUsers();
    };
  }, [firebaseUser, activeProfile]);

  const isAdmin = activeProfile?.role === 'admin';
  const isPasteur = activeProfile?.role === 'pasteur';
  const isReferent = activeProfile?.role === 'referent';
  const myFamily = useMemo(() => families.find((f) => f.id === activeProfile?.familyId) || null, [families, activeProfile]);

  const scopedNpList = useMemo(() => {
    if (!activeProfile) return [];
    if (isAdmin || isPasteur) return npList;
    if (isReferent) {
      return npList.filter((np) => activeProfile.familyId && np.referent?.familleId === activeProfile.familyId);
    }
    return [];
  }, [npList, activeProfile, isAdmin, isPasteur, isReferent]);

  const filteredList = useMemo(() => {
    return scopedNpList.filter((np) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        (np.identite?.nomPrenoms || '').toLowerCase().includes(q) ||
        (np.localisation?.quartierDomicile || '').toLowerCase().includes(q) ||
        (np.localisation?.telephonePrincipal || '').toLowerCase().includes(q);
      const matchStatus = filterStatus === 'all' || np.divers?.statut === filterStatus;
      const matchFamily =
        filterFamily === 'all' ||
        (filterFamily === 'unassigned' ? !np.referent?.familleId : np.referent?.familleId === filterFamily);
      return matchSearch && matchStatus && matchFamily;
    });
  }, [scopedNpList, searchQuery, filterStatus, filterFamily]);

  const stats = useMemo(() => {
    const total = scopedNpList.length;
    const unassigned = scopedNpList.filter((np) => !np.referent?.familleId).length;
    const toContact = scopedNpList.filter((np) => np.divers?.statut === 'À contacter').length;
    const inFollow = scopedNpList.filter((np) => np.divers?.statut === 'En suivi').length;
    const integrated = scopedNpList.filter((np) => np.divers?.statut === 'Intégré').length;

    const familyData = families.map((f) => ({
      name: f.name,
      count: scopedNpList.filter((np) => np.referent?.familleId === f.id).length,
      color: f.color
    }));
    if (isAdmin || isPasteur) {
      familyData.push({ name: 'Non attribuée', count: unassigned, color: '#94A3B8' });
    }

    const statusData = [
      { name: 'À contacter', value: toContact, color: '#D97706' },
      { name: 'En suivi', value: inFollow, color: '#2563EB' },
      { name: 'Intégré', value: integrated, color: '#059669' }
    ];
    if (isAdmin || isPasteur) {
      statusData.push({ name: 'Non attribuée', value: unassigned, color: '#94A3B8' });
    }

    return { total, unassigned, toContact, inFollow, integrated, familyData, statusData };
  }, [scopedNpList, families, isAdmin, isPasteur]);

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      if (auth) {
        await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPassword);
        setActiveTab('dashboard');
      } else if (IS_DEMO_MODE) {
        const matched = DEFAULT_ACCOUNTS.find((a) => a.email.toLowerCase() === loginEmail.trim().toLowerCase());
        if (!matched) {
          setLoginError('Compte démo introuvable.');
        } else {
          setActiveProfile(matched);
          setActiveTab('dashboard');
          showToast(`Mode démo local : ${matched.name}`);
        }
      }
    } catch {
      setLoginError('Adresse e-mail ou mot de passe incorrect.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleDemoLogin = (account) => {
    if (!IS_DEMO_MODE) return;
    setActiveProfile(account);
    setActiveTab('dashboard');
    setFilterFamily('all');
    setFilterStatus('all');
    setSearchQuery('');
    showToast(`Mode démo local : ${account.name}`);
  };

  const handleLogout = async () => {
    try {
      if (auth && firebaseUser) {
        await signOut(auth);
      }
    } catch (err) {
      console.error(err);
    }
    setActiveProfile(null);
    setSelectedNp(null);
    setActiveTab('dashboard');
  };

  const handleSeedData = async () => {
    if (!isAdmin) return;
    if (db && firebaseUser) {
      try {
        for (const fam of DEFAULT_FAMILIES) {
          await setDoc(doc(getFamiliesCollectionRef(), fam.id), fam, { merge: true });
        }
        for (const np of SAMPLE_NPS) {
          const { id, ...rest } = np;
          await addDoc(getNpCollectionRef(), rest);
        }
        showToast('Familles et exemples chargés dans Firestore.');
      } catch (err) {
        console.error(err);
        showToast('Erreur lors du chargement.', 'error');
      }
    } else if (IS_DEMO_MODE) {
      setFamilies(DEFAULT_FAMILIES);
      setAccounts(DEFAULT_ACCOUNTS);
      setNpList(SAMPLE_NPS);
      showToast('Exemples chargés en mémoire locale.');
    }
  };

  const handleOpenNewForm = () => {
    if (isPasteur) return;
    setEditingId(null);
    const today = new Date().toISOString().split('T')[0];
    if (isReferent && myFamily) {
      setFormData({
        ...EMPTY_FORM,
        referent: {
          familleId: myFamily.id,
          familleNom: myFamily.fullName,
          nomReferent: myFamily.referent,
          contactReferent: myFamily.phone,
          nomInvitePar: '',
          contactInvitePar: '',
          datePremiereVisite: today,
          dateAttribution: today
        },
        divers: { statut: 'À contacter', notes: [] }
      });
    } else {
      setFormData({ ...EMPTY_FORM, referent: { ...EMPTY_FORM.referent, datePremiereVisite: today } });
    }
    setActiveTab('form');
    setMobileMenuOpen(false);
  };

  const handleOpenEditForm = (np) => {
    if (isPasteur) return;
    setEditingId(np.id);
    setFormData({
      identite: { ...EMPTY_FORM.identite, ...(np.identite || {}) },
      localisation: { ...EMPTY_FORM.localisation, ...(np.localisation || {}) },
      referent: { ...EMPTY_FORM.referent, ...(np.referent || {}) },
      divers: { ...EMPTY_FORM.divers, ...(np.divers || {}) }
    });
    setActiveTab('form');
  };

  const handleSaveForm = async (e) => {
    e.preventDefault();
    if (isPasteur) return;
    if (!formData.identite.nomPrenoms.trim()) {
      showToast('Le nom et prénoms sont obligatoires.', 'error');
      return;
    }

    const now = new Date().toISOString();
    const today = now.split('T')[0];
    const updatedReferent = { ...formData.referent };
    let updatedStatut = formData.divers.statut;

    if (isReferent && myFamily) {
      updatedReferent.familleId = myFamily.id;
      updatedReferent.familleNom = myFamily.fullName;
      updatedReferent.nomReferent = myFamily.referent;
      updatedReferent.contactReferent = myFamily.phone;
      if (!updatedReferent.dateAttribution) updatedReferent.dateAttribution = today;
      if (updatedStatut === 'Non attribuée') updatedStatut = 'À contacter';
    } else if (isAdmin) {
      if (updatedReferent.familleId) {
        const fam = families.find((f) => f.id === updatedReferent.familleId);
        if (fam) {
          updatedReferent.familleNom = fam.fullName;
          updatedReferent.nomReferent = fam.referent;
          updatedReferent.contactReferent = fam.phone;
          if (!updatedReferent.dateAttribution) updatedReferent.dateAttribution = today;
          if (updatedStatut === 'Non attribuée') updatedStatut = 'À contacter';
        }
      } else {
        updatedReferent.familleNom = 'Non attribuée';
        updatedReferent.nomReferent = "En attente d'attribution";
        updatedReferent.contactReferent = '';
        updatedReferent.dateAttribution = '';
        updatedStatut = 'Non attribuée';
      }
    }

    try {
      if (editingId) {
        const existing = npList.find((n) => n.id === editingId);
        const patch = {
          identite: formData.identite,
          localisation: formData.localisation,
          referent: updatedReferent,
          divers: { ...formData.divers, statut: updatedStatut },
          meta: {
            ...(existing?.meta || {}),
            updatedAt: now,
            updatedBy: activeProfile.name,
            updatedByUid: firebaseUser?.uid || activeProfile.id
          }
        };
        if (db && firebaseUser) {
          await updateDoc(doc(getNpCollectionRef(), editingId), patch);
        } else {
          setNpList((prev) => prev.map((n) => (n.id === editingId ? { ...n, ...patch } : n)));
        }
        showToast('Fiche mise à jour.');
      } else {
        const newRecord = {
          identite: formData.identite,
          localisation: formData.localisation,
          referent: updatedReferent,
          divers: { ...formData.divers, statut: updatedStatut },
          meta: {
            createdAt: now,
            updatedAt: now,
            updatedBy: activeProfile.name,
            createdByUid: firebaseUser?.uid || activeProfile.id,
            createdByEmail: activeProfile.email,
            createdByRole: activeProfile.role
          }
        };
        if (db && firebaseUser) {
          await addDoc(getNpCollectionRef(), newRecord);
        } else {
          setNpList((prev) => [{ id: 'np-' + Date.now(), ...newRecord }, ...prev]);
        }
        showToast('Nouvelle personne enregistrée.');
      }
      setActiveTab('list');
    } catch (err) {
      console.error(err);
      showToast('Erreur de sauvegarde (vérifiez vos droits).', 'error');
    }
  };

  const handleQuickAssignFamily = async (np, newFamilyId) => {
    if (!isAdmin) return;
    const now = new Date().toISOString();
    const today = now.split('T')[0];
    const fam = newFamilyId ? families.find((f) => f.id === newFamilyId) : null;

    const nextReferent = fam
      ? { ...np.referent, familleId: fam.id, familleNom: fam.fullName, nomReferent: fam.referent, contactReferent: fam.phone, dateAttribution: today }
      : { ...np.referent, familleId: '', familleNom: 'Non attribuée', nomReferent: "En attente d'attribution", contactReferent: '', dateAttribution: '' };
    const nextStatut = fam ? (np.divers?.statut === 'Non attribuée' ? 'À contacter' : np.divers?.statut) : 'Non attribuée';

    try {
      if (db && firebaseUser) {
        await updateDoc(doc(getNpCollectionRef(), np.id), {
          referent: nextReferent,
          'divers.statut': nextStatut,
          'meta.updatedAt': now,
          'meta.updatedBy': activeProfile.name
        });
      } else {
        setNpList((prev) =>
          prev.map((item) =>
            item.id === np.id ? { ...item, referent: nextReferent, divers: { ...item.divers, statut: nextStatut }, meta: { ...item.meta, updatedAt: now, updatedBy: activeProfile.name } } : item
          )
        );
      }
      showToast(fam ? `Attribuée à ${fam.fullName}.` : 'Remise en "Non attribuée".');
    } catch (err) {
      console.error(err);
      showToast("Erreur lors de l'attribution.", 'error');
    }
  };

  const handleDeleteNp = async () => {
    if (!isAdmin || !deleteConfirmTarget) return;
    try {
      if (db && firebaseUser) {
        await deleteDoc(doc(getNpCollectionRef(), deleteConfirmTarget.id));
      } else {
        setNpList((prev) => prev.filter((item) => item.id !== deleteConfirmTarget.id));
      }
      showToast('Fiche supprimée.');
      if (selectedNp?.id === deleteConfirmTarget.id) {
        setSelectedNp(null);
        setActiveTab('list');
      }
    } catch (err) {
      console.error(err);
      showToast('Erreur suppression.', 'error');
    } finally {
      setDeleteConfirmTarget(null);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNoteText.trim() || !selectedNp || isPasteur) return;
    const now = new Date().toISOString();
    const note = { id: 'note-' + Date.now(), texte: newNoteText.trim(), auteur: activeProfile.name, date: now };
    const nextNotes = [note, ...(selectedNp.divers?.notes || [])];

    try {
      if (db && firebaseUser) {
        await updateDoc(doc(getNpCollectionRef(), selectedNp.id), {
          'divers.notes': nextNotes,
          'meta.updatedAt': now,
          'meta.updatedBy': activeProfile.name
        });
      } else {
        const updatedNp = { ...selectedNp, divers: { ...selectedNp.divers, notes: nextNotes }, meta: { ...selectedNp.meta, updatedAt: now, updatedBy: activeProfile.name } };
        setNpList((prev) => prev.map((item) => (item.id === selectedNp.id ? updatedNp : item)));
        setSelectedNp(updatedNp);
      }
      setNewNoteText('');
      showToast('Observation ajoutée.');
    } catch (err) {
      console.error(err);
      showToast('Erreur ajout note.', 'error');
    }
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      showToast('Géolocalisation non supportée.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData((prev) => ({
          ...prev,
          localisation: { ...prev.localisation, coordonneesGPS: `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}` }
        }));
        showToast('Coordonnées GPS récupérées.');
      },
      () => showToast('Impossible de récupérer la position.', 'error')
    );
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const docId = (accountForm.uid || accountForm.id || 'user-' + Date.now()).trim();
    const payload = {
      id: docId,
      name: accountForm.name.trim(),
      email: accountForm.email.trim().toLowerCase(),
      role: accountForm.role,
      familyId: accountForm.role === 'referent' ? accountForm.familyId : null,
      phone: accountForm.phone.trim(),
      active: Boolean(accountForm.active)
    };
    try {
      if (db && firebaseUser) {
        await setDoc(doc(getUsersCollectionRef(), docId), payload, { merge: true });
        if (payload.role === 'referent' && payload.familyId) {
          const fam = families.find((f) => f.id === payload.familyId);
          if (fam) {
            await setDoc(doc(getFamiliesCollectionRef(), fam.id), { ...fam, referent: payload.name, phone: payload.phone }, { merge: true });
          }
        }
      } else {
        setAccounts((prev) => (prev.some((a) => a.id === docId) ? prev.map((a) => (a.id === docId ? payload : a)) : [...prev, payload]));
      }
      showToast('Compte enregistré.');
      setShowAccountModal(false);
    } catch (err) {
      console.error(err);
      showToast('Erreur sauvegarde compte.', 'error');
    }
  };

  const handleDeleteAccount = async (id) => {
    if (!isAdmin || id === activeProfile.id) return;
    try {
      if (db && firebaseUser) {
        await deleteDoc(doc(getUsersCollectionRef(), id));
      } else {
        setAccounts((prev) => prev.filter((a) => a.id !== id));
      }
      showToast('Compte supprimé.');
    } catch (err) {
      console.error(err);
      showToast('Erreur suppression compte.', 'error');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#1B365D] border-t-[#C8963E] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-[#1B365D] font-semibold text-sm">Vérification de la session sécurisée...</p>
        </div>
      </div>
    );
  }

  if (!activeProfile) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center p-4">
        <div className={`max-w-4xl w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 grid grid-cols-1 ${IS_DEMO_MODE ? 'lg:grid-cols-2' : 'max-w-md'}`}>
          <div className="p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-8">
                <MepoLogo className="w-12 h-12" />
                <div>
                  <h1 className="text-2xl font-extrabold text-[#1B365D] leading-tight">MEPO Connect</h1>
                  <p className="text-xs font-medium text-[#C8963E]">Suivi des Nouvelles Personnes • MEPO-CI</p>
                </div>
              </div>

              <h2 className="text-lg font-bold text-[#1B365D] mb-1">Connexion Responsable</h2>
              <p className="text-xs text-slate-500 mb-6">Authentification requise selon votre niveau d'habilitation.</p>

              {loginError && (
                <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Adresse e-mail</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="nom@mepo-ci.org"
                      className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Mot de passe</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      required={Boolean(auth)}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
                    />
                  </div>
                </div>
                <button type="submit" disabled={loginLoading} className="w-full bg-[#1B365D] hover:bg-[#142a4a] text-white font-semibold py-2.5 rounded-xl transition shadow-md text-sm">
                  {loginLoading ? 'Connexion...' : 'Se connecter'}
                </button>
              </form>
            </div>

            <p className="text-[11px] text-slate-400 mt-8">
              {db ? 'Firebase Auth + Firestore actifs.' : 'Mode démo local (désactivé dès que Firebase est configuré).'}
            </p>
          </div>

          {IS_DEMO_MODE && (
            <div className="bg-[#1B365D] p-8 sm:p-10 text-white flex flex-col justify-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8963E] uppercase tracking-wider mb-2">
                <Sparkles className="w-4 h-4" /> Démo locale uniquement
              </div>
              <h3 className="text-xl font-bold mb-2">Tester les 3 niveaux d'accès</h3>
              <p className="text-xs text-blue-100 mb-5">Ces boutons disparaissent automatiquement en production Firebase.</p>
              <div className="space-y-2">
                {DEFAULT_ACCOUNTS.map((acc) => {
                  const fam = DEFAULT_FAMILIES.find((f) => f.id === acc.familyId);
                  return (
                    <button
                      key={acc.id}
                      onClick={() => handleDemoLogin(acc)}
                      className="w-full p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 transition flex items-center justify-between text-left"
                    >
                      <div>
                        <p className="text-sm font-bold text-white leading-tight">{acc.name}</p>
                        <p className="text-[11px] text-blue-200">{fam ? fam.fullName : acc.email}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-[#C8963E] text-[#1B365D]">
                        {acc.role}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'list', label: isReferent ? 'Mes NP suivies' : 'Liste des NP', icon: Users, badge: scopedNpList.length },
    ...(!isPasteur ? [{ id: 'form', label: 'Ajouter une NP', icon: UserPlus, action: handleOpenNewForm }] : []),
    ...(isAdmin ? [{ id: 'access', label: 'Gestion des accès', icon: UserCog }] : [])
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-800 flex flex-col md:flex-row">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .print-area { box-shadow: none !important; border: none !important; padding: 0 !important; }
        }
      `}</style>

      {toast && (
        <div className={`no-print fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium ${toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-[#1B365D] text-white'}`}>
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4 text-[#C8963E]" />}
          {toast.message}
        </div>
      )}

      {deleteConfirmTarget && (
        <div className="no-print fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800">Supprimer cette fiche ?</h3>
            <p className="text-sm text-slate-500 mt-1">Confirmez la suppression de <strong>{deleteConfirmTarget.identite?.nomPrenoms}</strong>.</p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setDeleteConfirmTarget(null)} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold">Annuler</button>
              <button onClick={handleDeleteNp} className="flex-1 py-2.5 bg-rose-600 text-white rounded-xl text-sm font-semibold">Supprimer</button>
            </div>
          </div>
        </div>
      )}

      <aside className="no-print hidden md:flex md:flex-col w-64 bg-[#1B365D] text-white shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <MepoLogo className="w-10 h-10 shrink-0" />
          <div>
            <h1 className="font-bold text-base leading-tight">MEPO Connect</h1>
            <p className="text-[11px] text-[#C8963E]">MEPO-CI • Suivi NP</p>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id || (item.id === 'list' && activeTab === 'detail');
            return (
              <button
                key={item.id}
                onClick={() => (item.action ? item.action() : setActiveTab(item.id))}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${active ? 'bg-white/15 text-white' : 'text-blue-100 hover:bg-white/10'}`}
              >
                <span className="flex items-center gap-3"><Icon className="w-4 h-4" />{item.label}</span>
                {item.badge !== undefined && <span className="bg-[#C8963E] text-[#1B365D] text-xs font-bold px-2 py-0.5 rounded-full">{item.badge}</span>}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="mb-3 px-2">
            <p className="text-xs font-bold text-white truncate">{activeProfile.name}</p>
            <p className="text-[11px] text-[#C8963E] truncate">{isReferent && myFamily ? myFamily.fullName : ROLE_LABELS[activeProfile.role]}</p>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/10 hover:bg-rose-500/80 text-xs font-semibold transition">
            <LogOut className="w-3.5 h-3.5" /> Déconnexion
          </button>
        </div>
      </aside>

      <header className="no-print md:hidden bg-[#1B365D] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <MepoLogo className="w-8 h-8" />
          <div>
            <h1 className="font-bold text-sm leading-tight">MEPO Connect</h1>
            <p className="text-[10px] text-[#C8963E]">{activeProfile.name}</p>
          </div>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-lg hover:bg-white/10">
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <div className="no-print md:hidden fixed inset-0 z-30 bg-slate-900/50 pt-14" onClick={() => setMobileMenuOpen(false)}>
          <div className="bg-[#1B365D] text-white p-4 space-y-2" onClick={(e) => e.stopPropagation()}>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.id} onClick={() => { if (item.action) item.action(); else setActiveTab(item.id); setMobileMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium hover:bg-white/10">
                  <Icon className="w-4 h-4" /> {item.label}
                </button>
              );
            })}
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-rose-200 text-sm font-medium border-t border-white/10 mt-2">
              <LogOut className="w-4 h-4" /> Déconnexion
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full space-y-6">
        {isPasteur && (
          <div className="no-print bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2">
            <Eye className="w-4 h-4 text-emerald-600" /> Mode lecture seule — Accès de consultation globale (Pasteur)
          </div>
        )}

        {!dataLoading && npList.length === 0 && isAdmin && activeTab !== 'form' && (
          <div className="no-print bg-white border border-[#C8963E]/40 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-[#1B365D]">Base Firestore vide</h3>
              <p className="text-sm text-slate-500">Initialisez les 4 familles et des exemples de test.</p>
            </div>
            <button onClick={handleSeedData} className="px-5 py-2.5 bg-[#C8963E] text-white font-semibold rounded-xl text-sm shrink-0">
              Initialiser les données
            </button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#1B365D]">
                  {isReferent && myFamily ? `Tableau de bord — ${myFamily.fullName}` : 'Tableau de bord global'}
                </h2>
                <p className="text-sm text-slate-500">
                  {isReferent ? `Accès restreint à ${myFamily?.fullName || 'votre famille'}.` : 'Vue d’ensemble des 4 familles MEPO-CI.'}
                </p>
              </div>
              {!isPasteur && (
                <button onClick={handleOpenNewForm} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B365D] text-white font-semibold rounded-xl text-sm">
                  <Plus className="w-4 h-4" /> Nouvelle fiche NP
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-100"><span className="text-xs font-semibold text-slate-500 uppercase">Total NP</span><p className="text-3xl font-bold text-[#1B365D] mt-2">{stats.total}</p></div>
              <div className="bg-white rounded-2xl p-5 border border-slate-100"><span className="text-xs font-semibold text-amber-600 uppercase">À contacter</span><p className="text-3xl font-bold text-amber-600 mt-2">{stats.toContact}</p></div>
              <div className="bg-white rounded-2xl p-5 border border-slate-100"><span className="text-xs font-semibold text-blue-600 uppercase">En suivi</span><p className="text-3xl font-bold text-blue-600 mt-2">{stats.inFollow}</p></div>
              <div className="bg-white rounded-2xl p-5 border border-slate-100"><span className="text-xs font-semibold text-emerald-600 uppercase">Intégrés</span><p className="text-3xl font-bold text-emerald-600 mt-2">{stats.integrated}</p></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(isAdmin || isPasteur) && (
                <div className="bg-white rounded-2xl p-6 border border-slate-100">
                  <h3 className="text-base font-bold text-[#1B365D] mb-4">Répartition par Famille</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.familyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="count" name="NP" radius={[8, 8, 0, 0]}>
                          {stats.familyData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              <div className={`bg-white rounded-2xl p-6 border border-slate-100 ${isReferent ? 'lg:col-span-2' : ''}`}>
                <h3 className="text-base font-bold text-[#1B365D] mb-4">Répartition par Statut</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                        {stats.statusData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'list' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#1B365D]">{isReferent ? `Mes NP — ${myFamily?.fullName || ''}` : 'Toutes les NP'}</h2>
                <p className="text-sm text-slate-500">{filteredList.length} fiche(s)</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(isAdmin || isPasteur) && (
                  <button onClick={() => exportToCSV(filteredList)} className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold">
                    <Download className="w-4 h-4" /> Exporter CSV
                  </button>
                )}
                {!isPasteur && (
                  <button onClick={handleOpenNewForm} className="inline-flex items-center gap-2 px-4 py-2 bg-[#1B365D] text-white rounded-xl text-sm font-semibold">
                    <Plus className="w-4 h-4" /> Ajouter une NP
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="relative md:col-span-2">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Nom, quartier ou téléphone..." className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm" />
              </div>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white">
                <option value="all">Tous les statuts</option>
                {(isAdmin || isPasteur) && <option value="Non attribuée">Non attribuée</option>}
                <option value="À contacter">À contacter</option>
                <option value="En suivi">En suivi</option>
                <option value="Intégré">Intégré</option>
              </select>
              {(isAdmin || isPasteur) && (
                <select value={filterFamily} onChange={(e) => setFilterFamily(e.target.value)} className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white">
                  <option value="all">Toutes les familles</option>
                  <option value="unassigned">Non attribuées</option>
                  {families.map((f) => <option key={f.id} value={f.id}>{f.fullName}</option>)}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredList.map((np) => (
                <div key={np.id} className="bg-white rounded-2xl p-5 border border-slate-100 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${STATUS_STYLES[np.divers?.statut] || 'bg-slate-100'}`}>{np.divers?.statut}</span>
                      <span className="text-[11px] text-slate-400">{formatDateFR(np.referent?.datePremiereVisite)}</span>
                    </div>
                    <h3 onClick={() => { setSelectedNp(np); setActiveTab('detail'); }} className="text-lg font-bold text-[#1B365D] hover:text-[#C8963E] cursor-pointer mb-2">{np.identite?.nomPrenoms}</h3>
                    <div className="space-y-1.5 text-xs text-slate-600 mb-3">
                      <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-[#C8963E]" /><span className="truncate">{np.localisation?.quartierDomicile || '—'}</span></p>
                      <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-[#1B365D]" /><span>{np.localisation?.telephonePrincipal || '—'}</span></p>
                    </div>
                    {isAdmin ? (
                      <div className="mb-3 bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Attribution manuelle</label>
                        <select value={np.referent?.familleId || ''} onChange={(e) => handleQuickAssignFamily(np, e.target.value)} className="w-full text-xs font-semibold text-[#1B365D] bg-white border border-slate-200 rounded-lg px-2 py-1.5">
                          <option value="">Non attribuée</option>
                          {families.map((f) => <option key={f.id} value={f.id}>{f.fullName} ({f.referent})</option>)}
                        </select>
                      </div>
                    ) : (
                      <p className="text-xs font-semibold text-[#1B365D] mb-3 flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-[#C8963E]" />{np.referent?.familleNom || 'Non attribuée'}</p>
                    )}
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button onClick={() => { setSelectedNp(np); setActiveTab('detail'); }} className="text-xs font-semibold text-[#1B365D] hover:underline">Voir la fiche</button>
                    {!isPasteur && (
                      <div className="flex items-center gap-1">
                        <button onClick={() => handleOpenEditForm(np)} className="p-1.5 text-slate-400 hover:text-[#1B365D] rounded-lg"><Edit3 className="w-4 h-4" /></button>
                        {isAdmin && <button onClick={() => setDeleteConfirmTarget(np)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'form' && !isPasteur && (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-[#1B365D]">{editingId ? 'Modifier la fiche NP' : 'Nouvelle fiche NP'}</h2>
              <button onClick={() => setActiveTab('list')} className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-sm font-semibold">Annuler</button>
            </div>
            <form onSubmit={handleSaveForm} className="space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-100 space-y-4">
                <h3 className="text-base font-bold text-[#1B365D] border-b pb-2">I. Identité</h3>
                <input type="text" required placeholder="Nom et Prénoms *" value={formData.identite.nomPrenoms} onChange={(e) => setFormData({ ...formData, identite: { ...formData.identite, nomPrenoms: e.target.value } })} className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <select value={formData.identite.situationMatrimoniale} onChange={(e) => setFormData({ ...formData, identite: { ...formData.identite, situationMatrimoniale: e.target.value } })} className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white">
                    <option>Célibataire</option><option>Marié(e)</option><option>Fiancé(e)</option><option>Veuf/Veuve</option><option>Divorcé(e)</option>
                  </select>
                  <input type="number" min="0" value={formData.identite.nombreEnfants} onChange={(e) => setFormData({ ...formData, identite: { ...formData.identite, nombreEnfants: Number(e.target.value) } })} className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm" />
                </div>
                <input type="text" placeholder="Situation professionnelle" value={formData.identite.situationProfessionnelle} onChange={(e) => setFormData({ ...formData, identite: { ...formData.identite, situationProfessionnelle: e.target.value } })} className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm" />
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-100 space-y-4">
                <h3 className="text-base font-bold text-[#1B365D] border-b pb-2">II. Localisation & Domus</h3>
                <input type="text" placeholder="Quartier et domicile" value={formData.localisation.quartierDomicile} onChange={(e) => setFormData({ ...formData, localisation: { ...formData.localisation, quartierDomicile: e.target.value } })} className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm" />
                <div className="flex gap-2">
                  <input type="text" placeholder="Coordonnées GPS" value={formData.localisation.coordonneesGPS} onChange={(e) => setFormData({ ...formData, localisation: { ...formData.localisation, coordonneesGPS: e.target.value } })} className="flex-1 px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm" />
                  <button type="button" onClick={handleUseGPS} className="px-3.5 py-2 bg-blue-50 text-[#1B365D] rounded-xl text-xs font-semibold flex items-center gap-1.5"><Navigation className="w-4 h-4" /> GPS</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="tel" placeholder="Téléphone principal" value={formData.localisation.telephonePrincipal} onChange={(e) => setFormData({ ...formData, localisation: { ...formData.localisation, telephonePrincipal: e.target.value } })} className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm" />
                  <input type="tel" placeholder="Secondaire / WhatsApp" value={formData.localisation.telephoneSecondaire} onChange={(e) => setFormData({ ...formData, localisation: { ...formData.localisation, telephoneSecondaire: e.target.value } })} className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm" />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-100 space-y-4">
                <h3 className="text-base font-bold text-[#1B365D] border-b pb-2">III. Référence & Suivi</h3>
                {isAdmin ? (
                  <select value={formData.referent.familleId} onChange={(e) => { const fid = e.target.value; const fam = families.find((f) => f.id === fid); setFormData({ ...formData, referent: { ...formData.referent, familleId: fid, familleNom: fam ? fam.fullName : 'Non attribuée', nomReferent: fam ? fam.referent : "En attente d'attribution", contactReferent: fam ? fam.phone : '' } }); }} className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white">
                    <option value="">Non attribuée</option>
                    {families.map((f) => <option key={f.id} value={f.id}>{f.fullName} — {f.referent}</option>)}
                  </select>
                ) : (
                  <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-[#1B365D]">{myFamily?.fullName}</div>
                )}
                <select value={formData.divers.statut} onChange={(e) => setFormData({ ...formData, divers: { ...formData.divers, statut: e.target.value } })} className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white">
                  {isAdmin && <option>Non attribuée</option>}
                  <option>À contacter</option><option>En suivi</option><option>Intégré</option>
                </select>
              </div>

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setActiveTab('list')} className="px-6 py-2.5 border border-slate-200 bg-white rounded-xl text-sm font-semibold">Annuler</button>
                <button type="submit" className="px-8 py-2.5 bg-[#1B365D] text-white rounded-xl text-sm font-semibold">Enregistrer</button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'detail' && selectedNp && (
          <div className="max-w-4xl mx-auto space-y-5">
            <div className="no-print flex items-center justify-between">
              <button onClick={() => setActiveTab('list')} className="text-sm font-semibold text-[#1B365D] hover:underline">← Retour</button>
              <div className="flex gap-2">
                <button onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold"><Printer className="w-4 h-4" /> PDF</button>
                {!isPasteur && <button onClick={() => handleOpenEditForm(selectedNp)} className="inline-flex items-center gap-2 px-4 py-2 bg-[#1B365D] text-white rounded-xl text-sm font-semibold"><Edit3 className="w-4 h-4" /> Modifier</button>}
              </div>
            </div>
            <div className="print-area bg-white rounded-2xl border border-slate-100 overflow-hidden">
              <div className="bg-[#1B365D] text-white p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase text-[#C8963E] font-bold">Fiche NP</p>
                  <h2 className="text-2xl font-bold">{selectedNp.identite?.nomPrenoms}</h2>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${STATUS_STYLES[selectedNp.divers?.statut] || 'bg-white text-slate-800'}`}>{selectedNp.divers?.statut}</span>
              </div>
              <div className="p-6 space-y-5 text-sm">
                <p><strong>Quartier :</strong> {selectedNp.localisation?.quartierDomicile || '—'}</p>
                <p><strong>Téléphone :</strong> {selectedNp.localisation?.telephonePrincipal || '—'}</p>
                <p><strong>Famille :</strong> {selectedNp.referent?.familleNom}</p>
                {selectedNp.localisation?.coordonneesGPS && (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedNp.localisation.coordonneesGPS)}`} target="_blank" rel="noreferrer" className="text-[#1B365D] font-semibold inline-flex items-center gap-1">
                    Ouvrir GPS <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {!isPasteur && (
                  <form onSubmit={handleAddNote} className="no-print flex gap-2 pt-3 border-t">
                    <input type="text" value={newNoteText} onChange={(e) => setNewNoteText(e.target.value)} placeholder="Ajouter une observation..." className="flex-1 px-3 py-2 border rounded-xl text-sm" />
                    <button type="submit" className="px-4 py-2 bg-[#1B365D] text-white rounded-xl text-sm font-semibold">Ajouter</button>
                  </form>
                )}
                <div className="space-y-2">
                  {(selectedNp.divers?.notes || []).map((n) => (
                    <div key={n.id} className="bg-slate-50 p-3 rounded-xl">
                      <p>{n.texte}</p>
                      <span className="text-[11px] text-slate-400">{n.auteur} • {formatDateTimeFR(n.date)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'access' && isAdmin && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#1B365D]">Gestion des accès</h2>
              <button
                onClick={() => { setAccountForm({ id: null, uid: '', name: '', email: '', role: 'referent', familyId: 'famille-1', phone: '', active: true }); setShowAccountModal(true); }}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1B365D] text-white rounded-xl text-sm font-semibold"
              >
                <Plus className="w-4 h-4" /> Nouveau compte
              </button>
            </div>

            {showAccountModal && (
              <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                <form onSubmit={handleSaveAccount} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3">
                  <h3 className="text-lg font-bold text-[#1B365D]">Habilitation Firestore</h3>
                  <input type="text" placeholder="UID Firebase Auth (recommandé)" value={accountForm.uid} onChange={(e) => setAccountForm({ ...accountForm, uid: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
                  <input type="text" required placeholder="Nom complet" value={accountForm.name} onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
                  <input type="email" required placeholder="E-mail" value={accountForm.email} onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
                  <input type="tel" placeholder="Téléphone" value={accountForm.phone} onChange={(e) => setAccountForm({ ...accountForm, phone: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm" />
                  <select value={accountForm.role} onChange={(e) => setAccountForm({ ...accountForm, role: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm bg-white">
                    <option value="referent">Référent</option><option value="pasteur">Pasteur (Lecture seule)</option><option value="admin">Administrateur</option>
                  </select>
                  {accountForm.role === 'referent' && (
                    <select value={accountForm.familyId || 'famille-1'} onChange={(e) => setAccountForm({ ...accountForm, familyId: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-sm bg-white">
                      {families.map((f) => <option key={f.id} value={f.id}>{f.fullName}</option>)}
                    </select>
                  )}
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={accountForm.active} onChange={(e) => setAccountForm({ ...accountForm, active: e.target.checked })} />
                    Compte actif
                  </label>
                  <div className="flex gap-2 pt-2">
                    <button type="button" onClick={() => setShowAccountModal(false)} className="flex-1 py-2 border rounded-xl text-sm font-semibold">Annuler</button>
                    <button type="submit" className="flex-1 py-2 bg-[#1B365D] text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-1"><Save className="w-4 h-4" /> Enregistrer</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {accounts.map((acc) => (
                <div key={acc.id} className="bg-white rounded-2xl p-5 border border-slate-100 flex flex-col justify-between">
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-[#1B365D] mb-2">{ROLE_LABELS[acc.role]}</span>
                    <h3 className="font-bold text-[#1B365D]">{acc.name}</h3>
                    <p className="text-xs text-slate-500">{acc.email}</p>
                    <p className="text-[11px] text-slate-400 mt-1">ID/UID : {acc.id} • {acc.active === false ? 'Désactivé' : 'Actif'}</p>
                  </div>
                  <div className="flex justify-end gap-3 mt-4 pt-3 border-t">
                    <button onClick={() => { setAccountForm({ id: acc.id, uid: acc.id, name: acc.name, email: acc.email, role: acc.role, familyId: acc.familyId || 'famille-1', phone: acc.phone || '', active: acc.active !== false }); setShowAccountModal(true); }} className="text-xs font-semibold text-[#1B365D]">Modifier</button>
                    {acc.id !== activeProfile.id && <button onClick={() => handleDeleteAccount(acc.id)} className="text-xs font-semibold text-rose-600">Supprimer</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
