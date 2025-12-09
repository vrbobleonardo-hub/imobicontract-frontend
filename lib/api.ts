export type Contract = {
  id: string;
  tipo: string;
  locador: string;
  locatario: string;
  valorMensal: number;
  status: string;
};

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL ?? 'http://localhost:4000';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Erro na requisição');
  }
  return response.json() as Promise<T>;
}

export async function getContracts(): Promise<Contract[]> {
  const res = await fetch(`${API_BASE}/api/contracts`);
  return handleResponse<Contract[]>(res);
}

export async function createContract(data: {
  tipo: string;
  locador: string;
  locatario: string;
  valorMensal: number;
}): Promise<Contract> {
  const res = await fetch(`${API_BASE}/api/contracts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Contract>(res);
}

export async function sendChatMessage(message: string): Promise<{ reply: string }> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
  return handleResponse<{ reply: string }>(res);
}
