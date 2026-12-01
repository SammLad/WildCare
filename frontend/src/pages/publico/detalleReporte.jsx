import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import deerImage from '../../assets/deer.png';
import { getReports, getSession, saveReports } from '../../servicios/auth';
import '../../assets/styles/home.css';

const VALID_TRANSITIONS = {
    Pendiente: ['Validado', 'Solicitar información', 'Descartado'],
    Validado: ['En atención', 'Solicitar información', 'Descartado'],
    'En atención': ['Resuelto', 'Cerrado'],
    'Solicitar información': ['Pendiente', 'Validado', 'Descartado'],
    Resuelto: ['Cerrado'],
};

export default function ReportDetailPage() {
    const { reportId } = useParams();
    const session = getSession();
    const [reports, setReports] = useState(getReports);
    const report = useMemo(() => reports.find((item) => item.id === decodeURIComponent(reportId)), [reports, reportId]);
    const [nextStatus, setNextStatus] = useState(report ? (VALID_TRANSITIONS[report.estado]?.[0] || '') : '');
    const [observation, setObservation] = useState('');
    const [message, setMessage] = useState('');

    if (!report) {
        return (
            <div className="page-shell">
                <header className="page-header">
                    <Link to="/" className="brand"><img className="brand__mark" src={deerImage} alt="" /><span>Wild Care</span></Link>
                    <nav className="page-nav" aria-label="Navegación secundaria">
                        <Link className="page-back-link" to="/reportes"><span aria-hidden="true">←</span> Volver a reportes</Link>
                    </nav>
                </header>
                <main className="page-main"><p className="report-empty">No encontramos el reporte solicitado.</p></main>
            </div>
        );
    }

    const role = session?.rol || '';
    const canViewPrivateLocation = ['admin', 'rescatista', 'refugio'].includes(role);
    const isAuthorizedResponsible = role === 'admin' || (!!report.responsable && report.responsable === session?.nombre);
    const history = Array.isArray(report.historial) ? report.historial : [{ estado: report.estado, fecha: report.fecha, observacion: 'Reporte registrado.', usuario: report.reportadoPor || 'Ciudadano' }];

    function closeCase() {
        if (!isAuthorizedResponsible) return;
        if (!observation.trim()) {
            setMessage('La observación es obligatoria para cerrar el caso formalmente.');
            return;
        }
        const updatedReport = {
            ...report,
            estado: 'Cerrado',
            cerradoPor: session.nombre,
            historial: [...history, { estado: 'Cerrado', fecha: new Date().toLocaleString('es-CO'), observacion: observation.trim(), usuario: session.nombre }],
        };
        const updated = reports.map((item) => item.id === report.id ? updatedReport : item);
        saveReports(updated);
        setReports(updated);
        setObservation('');
        setMessage('Caso cerrado formalmente y registrado en el historial.');
    }

    function updateCase() {
        if (!isAuthorizedResponsible) return;
        if (!nextStatus) {
            setMessage('Selecciona una transición válida.');
            return;
        }
        if (!observation.trim()) {
            setMessage('La observación es obligatoria para registrar el cambio.');
            return;
        }
        const updatedReport = {
            ...report,
            estado: nextStatus,
            historial: [...history, { estado: nextStatus, fecha: new Date().toLocaleString('es-CO'), observacion: observation.trim(), usuario: session.nombre }],
        };
        const updated = reports.map((item) => item.id === report.id ? updatedReport : item);
        saveReports(updated);
        setReports(updated);
        setObservation('');
        setMessage(`El caso pasó a ${nextStatus}.`);
    }

    const transitions = VALID_TRANSITIONS[report.estado] || [];

    return (
        <div className="page-shell">
            <header className="page-header">
                <Link to="/" className="brand"><img className="brand__mark" src={deerImage} alt="" /><span>Wild Care</span></Link>
                <nav className="page-nav" aria-label="Navegación secundaria">
                    <Link className="page-back-link" to="/reportes"><span aria-hidden="true">←</span> Volver a reportes</Link>
                </nav>
            </header>
            <main className="page-main report-detail-page">
                <div className="detail-layout">
                    <section className="detail-card">
                        <div className="detail-card__header">
                            <div><span className="eyebrow">Radicado</span><h1>{report.id}</h1></div>
                            <span className="status-pill">{report.estado}</span>
                        </div>
                        <dl className="detail-facts">
                            <div><dt>Especie</dt><dd>{report.especie || 'No identificada'}</dd></div>
                            <div><dt>Fecha</dt><dd>{report.fecha || 'No registrada'}</dd></div>
                            <div><dt>Urgencia</dt><dd>{report.nivelUrgencia || report.emergencia || 'Por evaluar'}</dd></div>
                            <div><dt>Ubicación visible</dt><dd>{canViewPrivateLocation ? (report.direccion || report.ubicacion || 'No registrada') : (report.municipio || report.ubicacion || 'Ubicación general disponible')}</dd></div>
                            {canViewPrivateLocation && report.coordenadas && <div><dt>Coordenadas</dt><dd>{report.coordenadas}</dd></div>}
                            <div><dt>Responsable</dt><dd>{report.responsable || 'Sin asignar'}</dd></div>
                        </dl>
                        <div className="detail-description"><h2>Descripción</h2><p>{report.descripcion || report.descripcionSituacion || 'Sin descripción.'}</p></div>
                    </section>

                    <aside className="timeline-card">
                        <h2>Historial cronológico</h2>
                        <ol className="case-timeline">
                            {[...history].reverse().map((entry, index) => (
                                <li key={`${entry.estado}-${entry.fecha}-${index}`}>
                                    <strong>{entry.estado}</strong>
                                    <small>{entry.fecha}</small>
                                    <p>{entry.observacion}</p>
                                    {entry.usuario && <small>Por: {entry.usuario}</small>}
                                </li>
                            ))}
                        </ol>
                    </aside>
                </div>

                {isAuthorizedResponsible ? (
                    <section className="responsible-actions">
                        <h2>Acciones del responsable autorizado</h2>
                        <label htmlFor="transition">Nueva transición válida</label>
                        <select id="transition" value={nextStatus} onChange={(event) => setNextStatus(event.target.value)}>
                            <option value="">Selecciona una transición</option>
                            {transitions.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                        <label htmlFor="observation">Observación obligatoria</label>
                        <textarea id="observation" value={observation} onChange={(event) => setObservation(event.target.value)} rows="4" placeholder="Describe el cambio o la decisión tomada" />
                        <div className="responsible-actions__buttons">
                            <button type="button" className="button button--primary" onClick={updateCase}>Registrar cambio</button>
                            <button type="button" className="button button--danger" onClick={closeCase}>Cerrar caso formalmente</button>
                        </div>
                    </section>
                ) : (
                    <p className="responsible-note">El panel de transición y cierre está disponible únicamente para el responsable autorizado.</p>
                )}
                {message && <p className="form-message form-message--success" role="status">{message}</p>}
            </main>
        </div>
    );
}
