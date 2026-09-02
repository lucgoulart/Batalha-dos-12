export interface Campeonato {
  id: string;

  nome: string;

  temporada: string;

  numeroJogadores: number;

  valorInscricao: number;

  premiacao: number;

  status:
    | 'INSCRICOES'
    | 'EM_ANDAMENTO'
    | 'MATA_MATA'
    | 'FINALIZADO';

  dataInicio?: string;

  dataFim?: string;
}