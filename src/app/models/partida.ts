export interface Partida {

  id: string;

  rodada: number;

  jogadorCasaId: string;

  jogadorForaId: string;

  fase:
    | 'PONTOS_CORRIDOS'
    | 'QUARTAS'
    | 'SEMIFINAL'
    | 'FINAL';

  data?: string;

  horario?: string;

  golsCasa?: number;

  golsFora?: number;

  status:
    | 'AGUARDANDO_DATA'
    | 'AGENDADA'
    | 'FINALIZADA'
    | 'CANCELADA_POR_EMPATE';

  tipoResultado?:
    | 'NORMAL'
    | 'WO'
    | 'QUEDA_CONEXAO';

  vencedorId?: string;

  comprovanteUrl?: string;

}