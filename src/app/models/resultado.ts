export interface Resultado {
  id: string;

  partidaId: string;

  golsCasa: number;
  golsFora: number;
  vencedorId?: string;

  tipo:
    | 'NORMAL'
    | 'WO'
    | 'QUEDA_CONEXAO';

  comprovanteUrl?: string;

  cadastradoEm: string;
}