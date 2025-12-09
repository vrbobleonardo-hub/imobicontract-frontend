type Props = {
  photoLabel: string;
  ambiente: string;
  severidade?: string;
  descricaoAmbiente?: string;
  resumo?: string;
  recomendacao?: string;
  descricaoDanos?: string;
  possiveisCausas?: string;
  riscosSeNaoTratar?: string;
  fotoPreviewUrl?: string;
  onImageClick?: () => void;
};

const severityClass = (sev?: string) => {
  const val = (sev || '').toLowerCase();
  if (val.includes('grave')) return { className: 'pill', style: { background: '#fee2e2', color: '#991b1b' } };
  if (val.includes('moder')) return { className: 'pill amber' };
  if (val.includes('leve')) return { className: 'pill green' };
  if (val.includes('sem')) return { className: 'pill', style: { background: '#e0f2fe', color: '#075985' } };
  return { className: 'pill gray' };
};

const severityLabel = (sev?: string) => sev || 'N/A';

const InspectionEnvironmentCard = ({
  photoLabel,
  ambiente,
  severidade,
  descricaoAmbiente,
  resumo,
  recomendacao,
  descricaoDanos,
  possiveisCausas,
  riscosSeNaoTratar,
  fotoPreviewUrl,
  onImageClick,
}: Props) => {
  const sev = severityClass(severidade);
  return (
    <div className="card" style={{ padding: 14, display: 'grid', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div>
          <p className="text-heading" style={{ margin: 0 }}>{ambiente || 'Ambiente'}</p>
          <p className="text-muted" style={{ margin: 0 }}>
            {photoLabel}
          </p>
        </div>
        <span className={sev.className} style={sev.style}>
          {severityLabel(severidade)}
        </span>
      </div>

      <div
        style={{
          border: '1px solid #e5e7eb',
          borderRadius: 12,
          padding: 10,
          display: 'flex',
          gap: 10,
          alignItems: 'center',
          background: '#f9fafb',
        }}
      >
        {fotoPreviewUrl ? (
          <img
            src={fotoPreviewUrl}
            alt={ambiente || 'Foto'}
            onClick={onImageClick}
            style={{
              width: 140,
              height: 100,
              objectFit: 'cover',
              borderRadius: 10,
              border: '1px solid #e5e7eb',
              cursor: onImageClick ? 'pointer' : 'default',
            }}
          />
        ) : (
          <div
            style={{
              width: 140,
              height: 100,
              borderRadius: 10,
              border: '1px dashed #d1d5db',
              background: '#f3f4f6',
              display: 'grid',
              placeItems: 'center',
              color: '#6b7280',
              fontSize: 13,
            }}
          >
            📷 Sem prévia da foto
          </div>
        )}
        <div style={{ display: 'grid', gap: 6, minWidth: 0 }}>
          <p className="text-body" style={{ margin: 0, lineHeight: 1.4 }}>
            {descricaoAmbiente || 'Descrição do ambiente não informada.'}
          </p>
          {(!severidade || severidade === 'sem_danos') && (
            <p className="text-muted" style={{ margin: 0 }}>
              Nenhum dano relevante identificado pela IA.
            </p>
          )}
          {resumo && (
            <p className="text-heading" style={{ margin: 0 }}>
              {resumo}
            </p>
          )}
          {descricaoDanos && (
            <p className="text-muted" style={{ margin: 0 }}>
              <strong>Descrição:</strong> {descricaoDanos}
            </p>
          )}
          {possiveisCausas && (
            <p className="text-muted" style={{ margin: 0 }}>
              <strong>Possíveis causas:</strong> {possiveisCausas}
            </p>
          )}
          {riscosSeNaoTratar && (
            <p className="text-muted" style={{ margin: 0 }}>
              <strong>Riscos se não tratar:</strong> {riscosSeNaoTratar}
            </p>
          )}
          {recomendacao && (
            <p className="text-muted" style={{ margin: 0 }}>
              <strong>Ação recomendada:</strong> {recomendacao}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default InspectionEnvironmentCard;
