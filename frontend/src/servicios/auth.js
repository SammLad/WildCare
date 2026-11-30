const USERS_KEY = 'anima_users';
const SESSION_KEY = 'anima_session';
const REPORTS_KEY = 'anima_reports';
const SESSION_EXPIRED_KEY = 'anima_session_expired';
const SESSION_DURATION = 8 * 60 * 60 * 1000;

export const VALID_ROLES = ['admin', 'usuario', 'rescatista', 'refugio'];

export const DEMO_ADMIN = {
  email: 'admin@wildcare.com',
  password: 'Admin2026!',
};

export const DEMO_ACCOUNTS = [
  DEMO_ADMIN,
  { email: 'usuario@wildcare.com', password: 'Usuario2026!', nombre: 'Ana García', rol: 'usuario' },
  { email: 'rescatista@wildcare.com', password: 'Rescate2026!', nombre: 'Equipo Rescate', rol: 'rescatista' },
  { email: 'refugio@wildcare.com', password: 'Refugio2026!', nombre: 'Refugio Esperanza', rol: 'refugio' },
];

export const ROLE_LABELS = {
  admin: 'Administrador',
  usuario: 'Ciudadano',
  rescatista: 'Rescatista',
  refugio: 'Refugio',
};

export function normalizeRole(role) {
  if (!role) return role;
  const normalized = String(role).trim().toLowerCase();
  if (normalized === 'ciudadano') return 'usuario';
  return normalized;
}

export function rolePath(role) {
  const normalized = normalizeRole(role);
  if (!normalized) return '/';
  if (normalized === 'admin') return '/panel/admin';
  return VALID_ROLES.includes(normalized) ? `/panel/${normalized}` : '/';
}

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(value)) throw new Error(`El contenido de ${key} no es una lista.`);
    return value;
  } catch (error) {
    console.error(`No se pudieron leer los datos de ${key}.`, error);
    throw new Error('No fue posible leer los datos guardados. Recarga la página e inténtalo nuevamente.');
  }
}

function ensureDemoData() {
  const users = readArray(USERS_KEY).map((user) => ({
    ...user,
    rol: normalizeRole(user.rol),
  }));

  let usersChanged = false;
  DEMO_ACCOUNTS.forEach((account, index) => {
    if (!users.some((user) => user.email === account.email)) {
      users.push({
        id: `demo-${index}`,
        nombre: account.nombre || 'Administrador Wild Care',
        email: account.email,
        password: account.password,
        rol: account.rol || 'admin',
        estado: 'activo',
      });
      usersChanged = true;
    }
  });

  const normalizedUsers = users.map((user) => ({
    ...user,
    rol: VALID_ROLES.includes(normalizeRole(user.rol)) ? normalizeRole(user.rol) : 'usuario',
  }));

  if (usersChanged || JSON.stringify(users) !== JSON.stringify(normalizedUsers)) {
    localStorage.setItem(USERS_KEY, JSON.stringify(normalizedUsers));
  }

  const reports = readArray(REPORTS_KEY);
  if (reports.length === 0) {
    localStorage.setItem(REPORTS_KEY, JSON.stringify([
      {
        id: 'REP-1042',
        especie: 'Ave silvestre',
        ubicacion: 'Parque del Norte',
        descripcion: 'Ave encontrada en el suelo, con heridas leves y dificultad para volar.',
        estado: 'Pendiente',
        fecha: '2026-10-25',
        reportadoPor: 'Usuario demo',
      },
      {
        id: 'REP-1041',
        especie: 'Mamífero silvestre',
        ubicacion: 'Calle 142 con Carrera 19',
        descripcion: 'Se observó un mamífero en una zona urbana con síntomas de desorientación.',
        estado: 'En atención',
        fecha: '2026-10-24',
        reportadoPor: 'Usuario demo',
      },
    ]));
  }
}

ensureDemoData();

export function getUsers() {
  return readArray(USERS_KEY).map((user) => ({
    ...user,
    rol: normalizeRole(user.rol),
    estado: user.estado === 'inactivo' || user.estado === 'suspendido' ? 'inactivo' : 'activo',
  }));
}

export function getReports() {
  return readArray(REPORTS_KEY);
}

export function saveReports(reports) {
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
}

export function registerCitizen({ nombre, email, password }) {
  const users = getUsers();
  const normalizedEmail = email.trim().toLowerCase();
  if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
    throw new Error('Ya existe una cuenta registrada con ese correo.');
  }

  const user = {
    id: `usr-${Date.now()}`,
    nombre: nombre.trim(),
    email: normalizedEmail,
    password,
    rol: 'usuario',
    estado: 'activo',
  };

  localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
  return user;
}

export function signIn(identifier, password) {
  const normalizedIdentifier = identifier.trim().toLowerCase();
  const user = getUsers().find(
    (candidate) =>
      (candidate.email.toLowerCase() === normalizedIdentifier ||
        candidate.nombre.toLowerCase() === normalizedIdentifier) &&
      candidate.password === password &&
      candidate.estado === 'activo',
  );

  if (!user) throw new Error('Usuario o contraseña incorrectos, o la cuenta está inactiva.');

  const session = {
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: normalizeRole(user.rol),
    expiresAt: Date.now() + SESSION_DURATION,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  sessionStorage.removeItem(SESSION_EXPIRED_KEY);
  return session;
}

export function getSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (!session) return null;
    if (session.expiresAt && session.expiresAt <= Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.setItem(SESSION_EXPIRED_KEY, 'true');
      return null;
    }

    const activeSession = {
      ...session,
      rol: normalizeRole(session.rol),
      expiresAt: session.expiresAt || Date.now() + SESSION_DURATION,
    };
    if (!session.expiresAt) localStorage.setItem(SESSION_KEY, JSON.stringify(activeSession));
    return activeSession;
  } catch (error) {
    console.error('No se pudo recuperar la sesión actual.', error);
    return null;
  }
}

export function isSessionExpired() {
  return sessionStorage.getItem(SESSION_EXPIRED_KEY) === 'true';
}

export function clearSessionExpired() {
  sessionStorage.removeItem(SESSION_EXPIRED_KEY);
}

export function updateProfile(userId, { nombre, email }) {
  const users = getUsers();
  const normalizedEmail = email.trim().toLowerCase();
  if (users.some((user) => user.id !== userId && user.email.toLowerCase() === normalizedEmail)) {
    throw new Error('Ya existe una cuenta registrada con ese correo.');
  }

  const userIndex = users.findIndex((user) => user.id === userId);
  if (userIndex === -1) throw new Error('No se encontró la cuenta que deseas actualizar.');

  const updatedUser = { ...users[userIndex], nombre: nombre.trim(), email: normalizedEmail };
  users[userIndex] = updatedUser;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const session = getSession();
  if (session?.id === userId) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      ...session,
      nombre: updatedUser.nombre,
      email: updatedUser.email,
    }));
  }
  return updatedUser;
}

export function updateUserStatus(userId, estado) {
  if (!['activo', 'inactivo'].includes(estado)) {
    throw new Error('El estado de la cuenta no es válido.');
  }
  const session = getSession();
  if (session?.rol !== 'admin') {
    throw new Error('Solo un administrador puede cambiar el estado de las cuentas.');
  }

  const users = getUsers();
  const userIndex = users.findIndex((user) => user.id === userId);
  if (userIndex === -1) throw new Error('No se encontró la cuenta que deseas actualizar.');
  if (users[userIndex].id === session.id && estado === 'inactivo') {
    throw new Error('No puedes desactivar tu propia cuenta.');
  }

  users[userIndex] = { ...users[userIndex], estado };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return users;
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_EXPIRED_KEY);
}