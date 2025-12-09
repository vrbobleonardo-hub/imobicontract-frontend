import { useState } from 'react';
import { Inspection, addInspectionAddendum } from '../../lib/api';
import InlineAlert from '../InlineAlert';

type Props = {
  inspection: Inspection;
  addendums: any[];
  onUpdated: (inspection: Inspection) => void;
  onSuccess?: (msg: string) => void;
};

// Bloco de aditivos isolado para clareza e reutilização.
const InspectionAddendums = ({ inspection, addendums, onUpdated, onSuccess }: Props) => {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const updated = await addInspectionAddendum(inspection.id, text.trim());
      onUpdated(updated);
      setText('');
      onSuccess?.('Aditivo adicionado com sucesso.');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível adicionar o aditivo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ display: 'grid', gap: 10 }}>
      <h3 style={{ margin: 0 }}>Aditivos / complementos</h3>
      <div className="input">
        <label>Novo aditivo da vistoria</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Descreva um complemento ou observação adicional."
        />
      </div>
      <div className="actions" style={{ justifyContent: 'flex-start' }}>
        <button className="btn primary" onClick={handleAdd} disabled={loading}>
          {loading ? 'Adicionando...' : 'Adicionar aditivo'}
        </button>
      </div>

      {error && <InlineAlert type="error" message={error} />}

      {addendums.length > 0 ? (
        <div className="card" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
          <p className="section-title">Aditivos registrados</p>
          <div style={{ display: 'grid', gap: 8 }}>
            {addendums.map((a: any) => (
              <div key={a.id} style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 6 }}>
                <p style={{ margin: 0, fontWeight: 600 }}>{new Date(a.dataIso).toLocaleString()}</p>
                <p style={{ margin: '4px 0', color: '#0f172a' }}>{a.texto}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="muted">Nenhum aditivo registrado para esta vistoria.</p>
      )}
    </div>
  );
};

export default InspectionAddendums;
