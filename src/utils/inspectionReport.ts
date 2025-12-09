import { InspectionVisionResponse } from '../lib/api';

export type InspectionReportFormData = {
  tipoVistoria: 'entrada' | 'saida' | 'cautelar';
  dataVistoria: string; // yyyy-MM-dd
  cidadeUf: string;
  numeroLaudo?: string;

  endereco: string;
  complemento?: string;
  bairro?: string;
  cep?: string;
  tipoImovel?: string;
  usoImovel?: string; // residencial, comercial

  nomeLocador: string;
  cpfCnpjLocador?: string;
  nomeLocatario: string;
  cpfCnpjLocatario?: string;
  imobiliaria?: string;
  creci?: string;
  nomeVistoriador?: string;

  observacoesGerais?: string;
};

export function buildInspectionReportText(form: InspectionReportFormData, vision: InspectionVisionResponse): string {
  const lines: string[] = [];

  lines.push('IDENTIFICAÇÃO DO LAUDO');
  lines.push(`- Tipo de vistoria: ${form.tipoVistoria}`);
  lines.push(`- Data da vistoria: ${form.dataVistoria}`);
  lines.push(`- Cidade/UF: ${form.cidadeUf}`);
  if (form.numeroLaudo) lines.push(`- Número do laudo: ${form.numeroLaudo}`);
  lines.push('');

  lines.push('DADOS DO IMÓVEL');
  lines.push(
    `- Endereço: ${form.endereco}${form.complemento ? ', ' + form.complemento : ''}${
      form.bairro ? ', ' + form.bairro : ''
    }${form.cep ? ' - CEP ' + form.cep : ''}`
  );
  if (form.tipoImovel) lines.push(`- Tipo de imóvel: ${form.tipoImovel}`);
  if (form.usoImovel) lines.push(`- Uso: ${form.usoImovel}`);
  lines.push('');

  lines.push('PARTES ENVOLVIDAS');
  lines.push(`- Locador: ${form.nomeLocador}${form.cpfCnpjLocador ? ' – CPF/CNPJ: ' + form.cpfCnpjLocador : ''}`);
  lines.push(
    `- Locatário: ${form.nomeLocatario}${form.cpfCnpjLocatario ? ' – CPF/CNPJ: ' + form.cpfCnpjLocatario : ''}`
  );
  if (form.imobiliaria) lines.push(`- Imobiliária/Responsável: ${form.imobiliaria}${form.creci ? ' – CRECI: ' + form.creci : ''}`);
  if (form.nomeVistoriador) lines.push(`- Vistoriador: ${form.nomeVistoriador}`);
  lines.push('');

  lines.push('OBJETIVO DA VISTORIA');
  lines.push(
    `- Vistoria de ${form.tipoVistoria}, para registrar o estado do imóvel e embasar obrigações de locador e locatário.`
  );
  lines.push('');

  lines.push('RESUMO GERAL DA ANÁLISE (IA)');
  lines.push(vision.laudoGeral);
  lines.push('');

  lines.push('ANÁLISE POR AMBIENTE E FOTOS');
  vision.fotos.forEach((f) => {
    lines.push(`Ambiente: ${f.ambiente || 'Não informado'} (Foto ${f.fotoId})`);
    lines.push(`- Descrição: ${f.descricao || f.descricaoAmbiente || 'Não informado'}`);
    const danosList = f.danos || [];
    if (danosList.length === 0) {
      lines.push('- Danos: não foram identificados danos relevantes.');
    } else {
      danosList.forEach((d) => {
        lines.push(
          `- Dano: ${d.tipo} | Severidade: ${d.severidade} | Descrição: ${d.descricao} | Ação recomendada: ${d.acaoRecomendada}`
        );
      });
    }
    lines.push('');
  });

  lines.push('RECOMENDAÇÕES GERAIS');
  const recs: string[] = [];
  vision.fotos.forEach((f) => {
    (f.danos || [])
      .filter((d) => d.severidade !== 'leve')
      .forEach((d) => recs.push(`- ${d.tipo}: ${d.acaoRecomendada}`));
  });
  if (recs.length === 0) {
    recs.push('- Nenhuma recomendação crítica identificada. Acompanhar manutenção periódica.');
  }
  lines.push(...recs);
  lines.push('');

  lines.push('OBSERVAÇÕES FINAIS');
  lines.push(
    form.observacoesGerais ||
      'Este laudo conta com apoio de análise por IA e deve ser conferido presencialmente. Não substitui vistoria presencial nem parecer jurídico. Ajustes devem ser realizados antes da entrega ou devolução do imóvel.'
  );
  lines.push('');

  lines.push('ASSINATURAS');
  lines.push('______________________________  Locador');
  lines.push('______________________________  Locatário');
  lines.push('______________________________  Vistoriador');
  lines.push('______________________________  Imobiliária');

  return lines.join('\n');
}
