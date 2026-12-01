import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import deerImage from '../../assets/deer.png';
import { getReports } from '../../servicios/auth';
import '../../assets/styles/home.css';

export default function ReportsPage() {
    const reports = getReports();
    const [code, setCode] = useState('');
    const [status, setStatus] = useState('');
    const [date, setDate] = useState('');

    const statuses = useMemo(() => [...new Set(reports.map((report) => report.estado).filter(Boolean))], [reports]);

    const results = useMemo(() => reports.filter((report) => {
        const matchesCode = !code.trim() || report.id.toLowerCase().includes(code.trim().toLowerCase());
        const matchesStatus = !status || report.estado === status;
        const rawDate = String(report.fecha || report.fechaHora || '');
        const matchesDate = !date || rawDate.includes(date) || (/^\d{4}-\d{2}-\d{2}/.test(rawDate) && rawDate.startsWith(date));
        return matchesCode && matchesStatus && matchesDate;
    }), [reports, code, status, date]);

    function clearFilters() {
        setCode('');
        setStatus('');
        setDate('');
    }

    return (
        <div className="page-shell">
            <header className="page-header">
                <Link to="/" className="brand" aria-label="Wild Care, inicio">
                    <img className="brand__mark" src={deerImage} alt="" />
                    <span>Wild Care</span>
                </Link>
                <nav className="page-nav" aria-label="Navegación secundaria">
                    <Link className="page-back-link" to="/"><span aria-hidden="true">←</span> Volver al inicio</Link>
                </nav>
            </header>

            <main className="page-main report-search-page">
                <section className="report-search-hero">
                    <div className="report-search-hero__copy">
                        <span className="eyebrow">Transparencia y seguimiento</span>
                        <h1>Reportes comunitarios</h1>
                        <p>Consulta los casos compartidos por la comunidad y encuentra su información pública de seguimiento.</p>
                    </div>
                    <div className="report-search-hero__stat" aria-label={`${reports.length} casos publicados`}>
                        <span aria-hidden="true">✦</span>
                        <strong>{reports.length}</strong>
                        <small>casos publicados</small>
                    </div>
                </section>

                <section className="report-search-card" aria-label="Buscar reportes">
                    <div className="report-search-card__heading">
                        <div>
                            <span className="eyebrow">Búsqueda de casos</span>
                            <h2>Encuentra un reporte</h2>
                            <p>Usa el código, el estado o la fecha para filtrar los resultados.</p>
                        </div>
                        <span className="report-search-card__hint" aria-hidden="true">⌕</span>
                    </div>
                    <div className="report-search-toolbar">
                        <div className="report-filter-field">
                            <label htmlFor="report-code">Código de radicado</label>
                            <input id="report-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="Ej. REP-1042" />
                        </div>
                        <div className="report-filter-field">
                            <label htmlFor="report-status">Estado del caso</label>
                            <select id="report-status" value={status} onChange={(event) => setStatus(event.target.value)}>
                                <option value="">Todos los estados</option>
                                {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
                            </select>
                        </div>
                        <div className="report-filter-field">
                            <label htmlFor="report-date">Fecha del reporte</label>
                            <input id="report-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
                        </div>
                        <button type="button" className="button button--outline report-clear-button" onClick={clearFilters}>
                            <span aria-hidden="true">↺</span> Limpiar filtros
                        </button>
                    </div>
                </section>

                <section className="report-results" aria-live="polite">
                    <div className="report-results__header">
                        <div>
                            <span className="eyebrow">Información pública</span>
                            <h2>Casos reportados</h2>
                        </div>
                        <strong className="report-results__count">
                            {results.length} resultado{results.length === 1 ? '' : 's'}
                        </strong>
                    </div>
                    {results.length === 0 ? (
                        <div className="report-empty">
                            <span className="report-empty__icon" aria-hidden="true">⌕</span>
                            <h3>No encontramos coincidencias</h3>
                            <p>Prueba con otros datos o limpia los filtros para volver a ver todos los reportes.</p>
                            <button type="button" className="button button--outline" onClick={clearFilters}>Mostrar todos los casos</button>
                        </div>
                    ) : results.map((report) => (
                        <article className="public-report-row" key={report.id}>
                            <span className="public-report-row__mark" aria-hidden="true">✦</span>
                            <div className="public-report-row__content">
                                <div className="public-report-row__top">
                                    <span className="public-report-row__code">{report.id}</span>
                                    <span className="status-pill">{report.estado || 'Estado no disponible'}</span>
                                </div>
                                <h3>{report.especie || 'Especie por confirmar'}</h3>
                                <p className="public-report-row__location">
                                    <span aria-hidden="true">⌖</span> {report.municipio || report.ubicacion || 'Ubicación general no disponible'}
                                </p>
                            </div>
                            <div className="public-report-row__date">
                                <small>Fecha del reporte</small>
                                <strong>{report.fecha || 'No registrada'}</strong>
                            </div>
                            <Link className="button button--outline public-report-row__link" to={`/reportes/${encodeURIComponent(report.id)}`}>
                                Ver ficha <span aria-hidden="true">→</span>
                            </Link>
                        </article>
                    ))}
                </section>
            </main>
        </div>
    );
}
