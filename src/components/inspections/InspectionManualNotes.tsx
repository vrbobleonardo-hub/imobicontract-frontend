import { useState } from 'react';
import { Inspection, addInspectionManualNote } from '../../lib/api';
import InlineAlert from '../InlineAlert';

type Props = {
  inspection: Inspection;
  manualNotes: any[];
  onUpdated: (inspection: Inspection) => void;
  onSuccess?: (msg: string) => void;
};

// Observações manuais independentes do laudo da IA
const InspectionManualNotes = ({ inspection, manualNotes, onUpdated, onSuccess }: Props) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const updated = await addInspectionManualNote(inspection.id, text.trim());
      onUpdated(updated);
      setText('');
      onSuccess?.('Observação adicionada com sucesso.');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível adicionar a observação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ display: 'grid', gap: 10 }}>
      <h3 style={{ margin: 0 }}>Observações manuais</h3>
      <p className="muted" style={{ margin: 0 }}>
        Registre apontamentos manuais sem alterar o laudo da IA.
      </p>
      <div className="input">
        <label>Nova observação</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Descreva uma observação complementar..."
        />
      </div>
      <div className="actions" style={{ justifyContent: 'flex-start' }}>
        <button className="btn primary" onClick={handleAdd} disabled={loading}>
          {loading ? 'Adicionando...' : 'Adicionar observação'}
        </button>
      </div>

      {error && <InlineAlert type="error" message={error} />}

      {manualNotes?.length ? (
        <div className="card" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
          <p className="section-title" style={{ marginTop: 0 }}>
            Observações registradas
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            {manualNotes.map((note: any) => (
              <div key={note.id} style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 6 }}>
                <p style={{ margin: 0, fontWeight: 600 }}>
                  {note.createdAt ? new Date(note.createdAt).toLocaleString() : ''}
                </p>
                <p style={{ margin: '4px 0', color: '#0f172a' }}>{note.text}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="muted">Nenhuma observação manual cadastrada.</p>
      )}
    </div>
  );
};

export default InspectionManualNotes;
