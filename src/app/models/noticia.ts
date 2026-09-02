export interface Noticia {

  id: string;

  numero: number;

  titulo: string;

  resumo: string;

  conteudo: string;

  imagemUrl?: string;

  categoria?: string;

  tag?: string;

  destaque: boolean;

  publicada: boolean;

  publicadaEm?: string;

  criadaEm: string;

  atualizadaEm?: string;

}