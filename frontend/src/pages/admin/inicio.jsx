import React from "react";
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  getReports,
  getSession,
  getUsers,
  ROLE_LABELS,
  normalizeRole,
  rolePath,
  saveReports,
  signOut,
  updateProfile,
  updateUserStatus,
} from '../../servicios/auth';
import '../../assets/styles/dashboard.css';
import deerIcon from '../../assets/icowhite.png';

const PORTALS = {
  admin: {
    title: 'Centro de administración',
    subtitle: 'Gestiona usuarios, reportes y la coordinación del rescate de fauna silvestre.',
    navigation: ['Resumen', 'Reportes', 'Usuarios', 'Perfil'],
    intro: 'Panel general',
    actions: ['Supervisar casos activos', 'Revisar cuentas de la comunidad', 'Reforzar la seguridad de la información'],
  },
  usuario: {
    title: 'Mi espacio de usuario',
    subtitle: 'Reporta animales en peligro y consulta el estado de cada caso compartido.',
    navigation: ['Resumen', 'Mis reportes', 'Guía de auxilio', 'Perfil'],
    intro: 'Participación ciudadana',
    actions: ['Registrar emergencias', 'Seguimiento de reportes', 'Consultar recomendaciones de cuidado'],
  },
  rescatista: {
    title: 'Centro de rescate',
    subtitle: 'Consulta reportes pendientes, coordina atención y actualiza el avance del rescate.',
    navigation: ['Resumen', 'Alertas', 'Guía de campo', 'Perfil'],
    intro: 'Coordinación de rescates',
    actions: ['Revisa animales reportados', 'Coordina atención en campo', 'Registra traslado y entrega'],
  },
  refugio: {
    title: 'Panel del refugio',
    subtitle: 'Confirma ingresos, actualiza la recuperación y supervisa el historial médico del animal.',
    navigation: ['Resumen', 'Animales recibidos', 'Historial médico', 'Perfil'],
    intro: 'Gestión del refugio',
    actions: ['Revisa animales remitidos', 'Actualiza estado de recuperación', 'Registra evolución médica'],
  },
};

function formatDate(date) {
  return date || 'Fecha no registrada';
}

function createReport(form, reporter) {
  return {
    id: `REP-${Date.now().toString().slice(-6)}`,
    especie: form.get('especie').toString().trim(),
    ubicacion: form.get('ubicacion').toString().trim(),
    descripcion: form.get('descripcion').toString().trim(),
    coordenadas: form.get('coordenadas')?.toString().trim() || 'Sin coordenadas registradas',
    emergencia: form.get('emergencia')?.toString() || 'Media',
    fotos: form.getAll('fotos').map((file) => file.name).filter(Boolean),
    estado: 'Pendiente',
    fecha: new Date().toLocaleDateString('es-CO'),
    reportadoPor: reporter,
  };
}

export default function AdminDashboard() {
  const { role: routeRole } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(getSession);
  const role = normalizeRole(routeRole);
  const config = PORTALS[role];
  const [activeTab, setActiveTab] = useState(config?.navigation[0] || 'Resumen');
  const [reports, setReports] = useState(getReports);
  const [users, setUsers] = useState(getUsers);
  const [reportMessage, setReportMessage] = useState('');
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const [accountMessage, setAccountMessage] = useState('');
  const [accountError, setAccountError] = useState('');
  const [moderationFilter, setModerationFilter] = useState('Pendiente');
  const [moderationSearch, setModerationSearch] = useState('');
  const [moderationReason, setModerationReason] = useState('');

  const pendingCount = useMemo(
    () => reports.filter((report) => ['Pendiente', 'Reportado'].includes(report.estado)).length,
    [reports],
  );

  useEffect(() => {
    const remaining = session.expiresAt - Date.now();
    if (remaining <= 0) {
      signOut();
      navigate('/login', { replace: true, state: { sessionExpired: true } });
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      signOut();
      navigate('/login', { replace: true, state: { sessionExpired: true } });
    }, remaining);
    return () => window.clearTimeout(timeout);
  }, [session.expiresAt, navigate]);

  if (!config) return <Navigate to="/" replace />;
  if (!session) return <Navigate to="/login" replace />;
  if (normalizeRole(session.rol) !== role) return <Navigate to={rolePath(session.rol)} replace />;

  function updateReport(reportId, status) {
    const updated = reports.map((report) => (report.id === reportId ? { ...report, estado: status } : report));
    saveReports(updated);
    setReports(updated);
    setReportMessage(`El caso ${reportId} se actualizó: ${status}.`);
  }

  function moderateReport(reportId, nextStatus) {
    if (role !== 'admin') {
      setReportMessage('Solo un administrador puede moderar reportes.');
      return;
    }

    if (['Solicitar información', 'Descartado'].includes(nextStatus) && !moderationReason.trim()) {
      setReportMessage(`El motivo es obligatorio para ${nextStatus.toLowerCase()} el caso.`);
      return;
    }

    const updated = reports.map((report) => {
      if (report.id !== reportId) return report;
      const nextHistory = Array.isArray(report.historial) ? report.historial : [];
      return {
        ...report,
        estado: nextStatus,
        historial: [...nextHistory, {
          estado: nextStatus,
          fecha: new Date().toLocaleString('es-CO'),
          observacion: moderationReason.trim() || `El reporte fue marcado como ${nextStatus}.`,
          usuario: session.nombre,
        }],
      };
    });
    saveReports(updated);
    setReports(updated);
    setModerationReason('');
    setReportMessage(`El caso ${reportId} fue moderado: ${nextStatus}.`);
  }

  function assignResponsible(reportId, responsible) {
    if (role !== 'admin') {
      setReportMessage('Solo un administrador puede asignar responsables.');
      return;
    }
    if (!responsible) {
      setReportMessage('Selecciona un responsable autorizado.');
      return;
    }
    if (!moderationReason.trim()) {
      setReportMessage('La observación es obligatoria al asignar el responsable.');
      return;
    }

    const updated = reports.map((report) => {
      if (report.id !== reportId) return report;
      const nextHistory = Array.isArray(report.historial) ? report.historial : [];
      return {
        ...report,
        responsable: responsible,
        historial: [...nextHistory, {
          estado: report.estado,
          fecha: new Date().toLocaleDateString('es-CO'),
          observacion: `Responsable asignado: ${responsible}. ${moderationReason.trim()}`,
          usuario: session.nombre,
        }],
      };
    });
    saveReports(updated);
    setReports(updated);
    setModerationReason('');
    setReportMessage(`El caso ${reportId} quedó asignado a ${responsible}.`);
  }

  function submitCitizenReport(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const report = createReport(form, session.nombre);
    const updated = [report, ...reports];
    saveReports(updated);
    setReports(updated);
    setReportMessage(`Tu reporte ${report.id} fue guardado.`);
    event.currentTarget.reset();
  }

  function handleSignOut() {
    signOut();
    navigate('/', { replace: true });
  }

  function saveProfile(event) {
    event.preventDefault();
    setProfileMessage('');
    setProfileError('');
    const formData = new FormData(event.currentTarget);
    try {
      updateProfile(session.id, {
        nombre: formData.get('nombre').toString(),
        email: formData.get('email').toString(),
      });
      setSession(getSession());
      setProfileMessage('Tus datos se actualizaron correctamente.');
    } catch (error) {
      setProfileError(error.message);
    }
  }

  function toggleUserStatus(user) {
    setAccountMessage('');
    setAccountError('');
    const nextStatus = user.estado === 'activo' ? 'inactivo' : 'activo';
    try {
      setUsers(updateUserStatus(user.id, nextStatus));
      setAccountMessage(`La cuenta de ${user.nombre} ahora está ${nextStatus}.`);
    } catch (error) {
      setAccountError(error.message);
    }
  }

  const roleReports = role === 'usuario' ? reports.filter((report) => report.reportadoPor === session.nombre) : reports;

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link className="brand brand--footer" to="/">
          <img className="brand__mark" src={deerIcon} alt="" />
          <span>Wild Care</span>
        </Link>
        <div className="sidebar-label">Espacio de trabajo</div>
        <nav className="dashboard-nav" aria-label="Secciones del panel">
          {config.navigation.map((item, index) => (
            <button
              className={activeTab === item ? 'dashboard-nav__item is-active' : 'dashboard-nav__item'}
              key={item}
              onClick={() => setActiveTab(item)}
              type="button"
            >
              <span className="nav-icon">{['⌂', '◉', '✦'][index % 3]}</span>
              {item}
            </button>
          ))}
        </nav>

        <button className="button button--quiet dashboard-signout" type="button" onClick={handleSignOut}>
          Cerrar sesión
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="eyebrow">{config.intro}</p>
            <h1>{config.title}</h1>
          </div>
          <div className="user-badge">
            <span>{session.nombre}</span>
            <small>{ROLE_LABELS[session.rol] || session.rol}</small>
          </div>
        </header>

        <section className="dashboard-summary">
          <div className="summary-card">
            <span>Total de reportes</span>
            <strong>{reports.length}</strong>
          </div>
          <div className="summary-card">
            <span>Pendientes</span>
            <strong>{pendingCount}</strong>
          </div>
          <div className="summary-card">
            <span>Usuarios activos</span>
            <strong>{users.filter((user) => user.estado === 'activo').length}</strong>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">{config.title}</p>
              <h2>{config.subtitle}</h2>
            </div>
          </div>

          <div className="action-row">
            {config.actions.map((action) => (
              <span className="action-pill" key={action}>{action}</span>
            ))}
          </div>

          {reportMessage && (
            <p className="form-message form-message--success" role="status">
              {reportMessage}
            </p>
          )}

          {activeTab === 'Resumen' && (
            <div className="dashboard-grid">
              <article className="panel-card">
                <h3>Casos recientes</h3>
                <ul className="stack-list">
                  {roleReports.slice(0, 4).map((report) => (
                    <li key={report.id}>
                      <strong>{report.id}</strong>
                      <span>{report.especie}</span>
                      <small>{report.estado} · {formatDate(report.fecha)}</small>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="panel-card">
                <h3>Estado del sistema</h3>
                <p>La red WildCare está funcionando con reportes activos, coordinación de rescatistas y atención del refugio.</p>
              </article>
            </div>
          )}

          {activeTab === 'Reportes' && (
            <div className="moderation-panel">
              <div className="moderation-filters">
                <div className="field">
                  <label htmlFor="moderation-search">Buscar por radicado o especie</label>
                  <input id="moderation-search" value={moderationSearch} onChange={(event) => setModerationSearch(event.target.value)} placeholder="Ej. REP-1042 o ave" />
                </div>
                <div className="field">
                  <label htmlFor="moderation-status">Estado</label>
                  <select id="moderation-status" value={moderationFilter} onChange={(event) => setModerationFilter(event.target.value)}>
                    <option value="">Todos</option>
                    <option value="Pendiente">Pendientes de revisión</option>
                    <option value="Validado">Validados</option>
                    <option value="Solicitar información">Solicitar información</option>
                    <option value="Descartado">Descartados</option>
                    <option value="En atención">En atención</option>
                    <option value="Resuelto">Resueltos</option>
                    <option value="Cerrado">Cerrados</option>
                  </select>
                </div>
                <button type="button" className="button button--outline" onClick={() => { setModerationSearch(''); setModerationFilter('Pendiente'); }}>Limpiar filtros</button>
              </div>

              <label className="moderation-reason" htmlFor="moderation-reason">
                Motivo / observación obligatoria
                <textarea id="moderation-reason" value={moderationReason} onChange={(event) => setModerationReason(event.target.value)} rows="3" placeholder="Escribe la razón de la decisión o asignación" />
              </label>

              <div className="reports-panel">
                {reports
                  .filter((report) => !moderationFilter || report.estado === moderationFilter)
                  .filter((report) => !moderationSearch.trim() || `${report.id} ${report.especie}`.toLowerCase().includes(moderationSearch.trim().toLowerCase()))
                  .map((report) => (
                    <article className="report-row moderation-row" key={report.id}>
                      <div>
                        <strong>{report.id}</strong>
                        <p>{report.especie} · {report.municipio || report.ubicacion}</p>
                        <small>Responsable: {report.responsable || 'Sin asignar'}</small>
                      </div>
                      <span>{report.estado}</span>
                      {role === 'admin' && (
                        <div className="moderation-actions">
                          <button type="button" className="button button--quiet" onClick={() => moderateReport(report.id, 'Validado')}>Validar</button>
                          <button type="button" className="button button--outline" onClick={() => moderateReport(report.id, 'Solicitar información')}>Solicitar información</button>
                          <button type="button" className="button button--danger" onClick={() => moderateReport(report.id, 'Descartado')}>Descartar</button>
                          <select aria-label={`Responsable autorizado para ${report.id}`} defaultValue="" onChange={(event) => assignResponsible(report.id, event.target.value)}>
                            <option value="" disabled>Asignar responsable</option>
                            {users.filter((user) => ['rescatista', 'refugio', 'admin'].includes(normalizeRole(user.rol))).map((user) => (
                              <option key={user.id || user.email} value={user.nombre}>{user.nombre}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </article>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'Mis reportes' && (
            <form className="panel-card report-form" onSubmit={submitCitizenReport}>
              <label htmlFor="especie">Especie</label>
              <input id="especie" name="especie" required />

              <label htmlFor="ubicacion">Ubicación</label>
              <input id="ubicacion" name="ubicacion" required />

              <label htmlFor="coordenadas">Coordenadas</label>
              <input id="coordenadas" name="coordenadas" />

              <label htmlFor="emergencia">Nivel de emergencia</label>
              <select id="emergencia" name="emergencia" defaultValue="Media">
                <option value="Baja">Baja</option>
                <option value="Media">Media</option>
                <option value="Alta">Alta</option>
                <option value="Crítica">Crítica</option>
              </select>

              <label htmlFor="descripcion">Descripción</label>
              <textarea id="descripcion" name="descripcion" rows="3" required />

              <button className="button button--primary" type="submit">Guardar reporte</button>
            </form>
          )}

          {activeTab === 'Usuarios' && (
            <div className="users-panel">
              <p className="users-panel__intro">Consulta el rol y el estado de cada cuenta. Puedes activar o desactivar las cuentas de la comunidad.</p>
              {accountMessage && <p className="form-message form-message--success" role="status">{accountMessage}</p>}
              {accountError && <p className="form-message form-message--error" role="alert">{accountError}</p>}
              {users.map((user) => (
                <article className="user-row" key={user.id || user.email}>
                  <div>
                    <strong>{user.nombre}</strong>
                    <small>{user.email}</small>
                  </div>
                  <span>{ROLE_LABELS[user.rol] || user.rol}</span>
                  <span className={`account-status account-status--${user.estado}`}>
                    {user.estado === 'activo' ? 'Activa' : 'Inactiva'}
                  </span>
                  <button
                    className={user.estado === 'activo' ? 'button button--danger' : 'button button--outline'}
                    type="button"
                    onClick={() => toggleUserStatus(user)}
                    disabled={user.id === session.id}
                    aria-label={`${user.estado === 'activo' ? 'Desactivar' : 'Activar'} cuenta de ${user.nombre}`}
                  >
                    {user.estado === 'activo' ? 'Desactivar' : 'Activar'}
                  </button>
                </article>
              ))}
            </div>
          )}

          {activeTab === 'Perfil' && (
            <div className="profile-layout">
              <section className="panel-card profile-card">
                <p className="eyebrow">Datos de la cuenta</p>
                <h3>Mi perfil</h3>
                <p>Actualiza tu nombre y correo de contacto. Tu rol no se puede modificar desde este formulario.</p>
                <form className="profile-form" onSubmit={saveProfile}>
                  <label htmlFor="profile-name">Nombre completo</label>
                  <input id="profile-name" name="nombre" autoComplete="name" defaultValue={session.nombre} minLength="2" maxLength="100" required />
                  <label htmlFor="profile-email">Correo electrónico</label>
                  <input id="profile-email" name="email" type="email" autoComplete="email" defaultValue={session.email} maxLength="150" required />
                  <label htmlFor="profile-role">Rol</label>
                  <input id="profile-role" value={ROLE_LABELS[session.rol] || session.rol} readOnly />
                  {profileMessage && (
                    <p className="form-message form-message--success" role="status">
                      {profileMessage}
                    </p>
                  )}
                  {profileError && <p className="form-message form-message--error" role="alert">{profileError}</p>}
                  <button className="button button--primary" type="submit">Guardar cambios</button>
                </form>
              </section>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}