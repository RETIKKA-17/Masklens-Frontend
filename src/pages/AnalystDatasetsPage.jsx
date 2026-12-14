import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { APPROVED_DATASETS } from '../data/mockQueries';
import { MaskBadge } from '../components/ui/SharedUI';
import { ArrowLeftIcon } from '../components/Icons';

// Implements A2x.dc.html (Approved Datasets list) & A3x.dc.html (Dataset detail)
export default function AnalystDatasetsPage({ mode = 'list' }) {
  const { id } = useParams();
  const navigate = useNavigate();

  if (mode === 'detail') {
    const ds = APPROVED_DATASETS.find((d) => d.id === id) || APPROVED_DATASETS[0];
    return (
      <>
        <div>
          <button type="button" className="btn sec" style={{ height: 34, padding: '0 12px' }} onClick={() => navigate('/datasets')}>
            <ArrowLeftIcon size={15} />
            <span>Back to Approved Datasets</span>
          </button>
        </div>

        <div className="ml-page-head">
          <div>
            <h1 className="ml-page-title m">{ds.schema}.{ds.name}</h1>
            <div className="ml-page-sub">{ds.description} · Source: {ds.sourceDb} · {ds.rows} rows</div>
          </div>
          <button type="button" className="btn pri" onClick={() => navigate(`/query?dataset=${ds.name}`)}>
            Open in Query Workspace
          </button>
        </div>

        <div className="bx ml-table-scroll">
          <div className="hd" style={{ paddingBottom: 12 }}>
            <h2 className="t">Schema &amp; analyst masking rules</h2>
          </div>
          <div style={{ minWidth: 580 }}>
            <div className="row rh" style={{ gridTemplateColumns: '1.2fr .9fr .9fr 1.6fr' }}>
              <span>Column</span><span>SQL Type</span><span>Analyst access</span><span>Notes</span>
            </div>
            {ds.columns.map((col) => (
              <div key={col.name} className="row" style={{ gridTemplateColumns: '1.2fr .9fr .9fr 1.6fr' }}>
                <span className="m" style={{ fontWeight: 600 }}>{col.name}</span>
                <span className="m" style={{ color: '#5F6B7E' }}>{col.type}</span>
                <span><MaskBadge mode={col.access} /></span>
                <span style={{ color: '#3B475C' }}>{col.note}</span>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="ml-page-head">
        <div>
          <h1 className="ml-page-title">Approved Datasets</h1>
          <div className="ml-page-sub">
            Datasets cleared by Security Administration for analytical queries. Direct PII identifiers are hashed or blocked.
          </div>
        </div>
        <button type="button" className="btn pri" onClick={() => navigate('/query')}>
          Open Query Workspace
        </button>
      </div>

      <div className="ml-grid-3">
        {APPROVED_DATASETS.map((ds) => (
          <div key={ds.id} className="bx" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
            <div>
              <div className="m" style={{ fontSize: 15, fontWeight: 700, color: '#0B1F4B' }}>
                <Link to={`/datasets/${ds.id}`}>{ds.schema}.{ds.name}</Link>
              </div>
              <div style={{ fontSize: 12.5, color: '#5F6B7E', marginTop: 4 }}>
                {ds.sourceDb} · {ds.rows} rows · Updated {ds.updated}
              </div>
              <div style={{ fontSize: 13.5, color: '#3B475C', marginTop: 10, lineHeight: 1.5 }}>{ds.description}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn sec" style={{ height: 32, padding: '0 12px', fontSize: 12.5 }} onClick={() => navigate(`/datasets/${ds.id}`)}>
                Columns ({ds.columns.length})
              </button>
              <button type="button" className="btn pri" style={{ height: 32, padding: '0 12px', fontSize: 12.5 }} onClick={() => navigate(`/query?dataset=${ds.name}`)}>
                Query
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

