import { useState } from 'react';
import { Inspection, updateInspectionStatus } from '../../lib/api';
import InlineAlert from '../InlineAlert';

type Props = {
  inspection: Inspection;
  onUpdated: (inspection: Inspection) => void;
  statusOptions: { value: string; label: string }[];
  onSuccess?: (msg: string) => void;
};

// Editor de status isolado para reduzir complexidade na tela principal.
const InspectionStatusEditor = ({ inspection, onUpdated, statusOptions, onSuccess }: Props) => {
  const [statusEdit, setStatusEdit] = useState(inspection.status || '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!statusEdit) return;
    setLoading(true);
    setError(null);
    try {
      const updated = await updateInspectionStatus(inspection.id, statusEdit);
      onUpdated(updated);
      onSuccess?.('Status atualizado com sucesso.');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível atualizar o status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ display: 'grid', gap: 10 }}>
      <h3 style={{ margin: 0 }}>Atualizar status</h3>
      <div className="input" style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ minWidth: 200 }}>
          <label>Novo status</label>
          <select value={statusEdit} onChange={(e) => setStatusEdit(e.target.value)}>
            {statusOptions
              .filter((o) => o.value !== 'todos')
              .map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
          </select>
        </div>
        <button className="btn primary" onClick={handleSave} disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar status'}
        </button>
      </div>
      {error && <InlineAlert type="error" message={error} />}
    </div>
  );
};

export default InspectionStatusEditor;
