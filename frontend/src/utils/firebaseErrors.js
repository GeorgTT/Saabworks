// https://firebase.google.com/docs/auth/admin/errors?hl=en
const AUTH_MESSAGES = {
  'auth/invalid-email': 'Kehtetu e-posti aadress.',
  'auth/email-already-in-use': 'Selle e-posti aadressiga konto on juba olemas.',
  'auth/user-disabled': 'Konto on keelatud.',
  'auth/user-not-found': 'Sellise e-postiga kasutajat ei leitud.',
  'auth/wrong-password': 'Vale parool.',
  'auth/invalid-credential': 'Vale e-post või parool.',
  'auth/invalid-login-credentials': 'Vale e-post või parool.',
  'auth/missing-password': 'Parool on puudu.',
  'auth/weak-password': 'Parool on liiga nõrk (vähemalt 6 märki).',
  'auth/too-many-requests': 'Liiga palju katseid. Proovi hiljem uuesti.',
  'auth/network-request-failed': 'Võrguviga. Kontrolli internetiühendust.',
  'auth/operation-not-allowed': 'See sisselogimise meetod ei ole lubatud.',
  'auth/popup-closed-by-user': 'Aken suleti enne tegevuse lõpetamist.',
  'auth/cancelled-popup-request': 'Teine hüpikaken katkestas tegevuse.',
  'auth/expired-action-code': 'Toimingukood on aegunud.',
  'auth/invalid-action-code': 'Vigane toimingukood.',
};

export function mapFirebaseAuthError(error) {
  const code = error?.code || error?.message || '';
  if (typeof code === 'string' && AUTH_MESSAGES[code]) return AUTH_MESSAGES[code];
  return 'Tekkis ootamatu viga. Palun proovi uuesti.';
}
