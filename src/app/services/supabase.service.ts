import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { Partida } from '../models/partida';
import{ Noticia } from '../models/noticia';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {

  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      environment.supabaseUrl,
      environment.supabaseKey
    );
  }

  async loginAdmin(codigo: string) {
    const response = await fetch(
        `${environment.supabaseUrl}/functions/v1/admin-login`,
        {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ codigo })
        }
  );


    const data = await response.json();
    if (!response.ok || !data.sucesso) {
        throw new Error(data.erro || 'Código inválido.');
    }
    // Guarda a sessão no Supabase
    await this.supabase.auth.setSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token
    });
    return data;
    }

    async getSession() {
    return await this.supabase.auth.getSession();
  }

async listarJogadores() {

  const { data, error } =
    await this.supabase
      .from('jogadores')
      .select(`
        *,
        teams (
          id,
          name,
          short_name,
          country,
          country_code,
          logo_url,
          flag_url
        )
      `)
      .order('numero', { ascending: true });


  if (error) {
    throw error;
  }


  const jogadores =
    (data || []).map((jogador: any) => {

      if (
        jogador.teams &&
        jogador.teams.logo_url
      ) {

        const caminhoOriginal =
          jogador.teams.logo_url;

        /*
         * Os arquivos estão dentro de:
         *
         * team-assets/
         * └── team-assets/
         *     ├── logos/
         *     └── flags/
         *
         * O banco guarda somente:
         *
         * logos/fiorentina.png
         *
         * Portanto precisamos acrescentar
         * "team-assets/" ao caminho.
         */

        const caminhoStorage =
          caminhoOriginal.startsWith('team-assets/')
            ? caminhoOriginal
            : `team-assets/${caminhoOriginal}`;


        jogador.teams.logo_url =
          this.supabase
            .storage
            .from('team-assets')
            .getPublicUrl(
              caminhoStorage
            )
            .data
            .publicUrl;


        console.log(
          'TIME:',
          jogador.teams.name
        );

        console.log(
          'LOGO ORIGINAL:',
          caminhoOriginal
        );

        console.log(
          'CAMINHO STORAGE:',
          caminhoStorage
        );

        console.log(
          'URL FINAL:',
          jogador.teams.logo_url
        );

      }


      return jogador;

    });


  return jogadores;

}

  async definirSessao(accessToken: string, refreshToken: string) {
    const { data, error } =
      await this.supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken
      });

    if (error) {
      throw error;
    }

    return data;
  }

  async criarJogador(jogador: {
    nome: string;
    numero: number;
    whatsapp: string;
    user_fifa: string;
    time: string;
    team_id: string;
    pagamento: boolean;
    ativo: boolean;
  }) {

    const { data, error } = await this.supabase
      .from('jogadores')
      .insert([jogador])
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

    async atualizarJogador(
    id: string,
    jogador: {
      nome: string;
      numero: number;
      whatsapp: string;
      user_fifa: string;
      time: string;
      team_id: string;
      pagamento: boolean;
      ativo: boolean;
    }
  ) {

    const { data, error } = await this.supabase
      .from('jogadores')
      .update(jogador)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async removerJogador(id: string) {

    const { error } = await this.supabase
      .from('jogadores')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }

    return true;
  }

  async listarPartidas() {
    const { data, error } = await this.supabase
      .from('partidas')
      .select('*')
      .order('rodada', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      throw error;
    }

    return data || [];
  }

  async criarPartidas(partidas: Partida[]) {
    const partidasBanco = partidas.map(partida => ({
      rodada: partida.rodada,
      jogador_casa_id: partida.jogadorCasaId,
      jogador_fora_id: partida.jogadorForaId,
      fase: partida.fase,
      data: partida.data || null,
      horario: partida.horario || null,
      gols_casa: partida.golsCasa ?? null,
      gols_fora: partida.golsFora ?? null,
      status: partida.status,
      tipo_resultado: partida.tipoResultado || null,
      vencedor_id: partida.vencedorId || null,
      comprovante_url: partida.comprovanteUrl || null
    }));

    const { data, error } = await this.supabase
      .from('partidas')
      .insert(partidasBanco)
      .select();

    if (error) {
      throw error;
    }

    return data || [];
  }

  async atualizarAgendamentoPartida(
    id: string,
    data: string,
    horario: string
  ) {

    const { data: partida, error } = await this.supabase
      .from('partidas')
      .update({
        data: data,
        horario: horario,
        status: 'AGENDADA'
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return partida;
  }

  async atualizarResultadoPartida(
  id: string,
  golsCasa: number,
  golsFora: number,
  tipoResultado: 'NORMAL' | 'WO',
  vencedorId: string | null
) {

  const { data, error } = await this.supabase
    .from('partidas')
    .update({
      gols_casa: golsCasa,
      gols_fora: golsFora,
      tipo_resultado: tipoResultado,
      vencedor_id: vencedorId,
      status: 'FINALIZADA'
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

async listarTimes() {

  const { data, error } =
    await this.supabase
      .from('teams')
      .select('*')
      .order('name', {
        ascending: true
      });

  if (error) {

    throw error;

  }

  return data || [];

}


  async listarMataMataPartidas() {

    const { data, error } = await this.supabase
      .from('mata_mata_partidas')
      .select('*')
      .order('fase', { ascending: true })
      .order('numero_partida', { ascending: true });

    if (error) {
      throw error;
    }

    return data || [];
  }


  async criarMataMataPartidas(partidas: {
    fase: string;
    numero_partida: number;
    jogador_casa_id: string | null;
    jogador_fora_id: string | null;
    status?: string;
    partida_origem_1_id?: string | null;
    partida_origem_2_id?: string | null;
  }[]) {

    const { data, error } = await this.supabase
      .from('mata_mata_partidas')
      .insert(partidas)
      .select();

    if (error) {
      throw error;
    }

    return data || [];
  }


  async atualizarResultadoMataMata(
    id: string,
    golsCasa: number,
    golsFora: number,
    tipoResultado: 'NORMAL' | 'WO',
    vencedorId: string | null
  ) {

    const { data, error } = await this.supabase
      .from('mata_mata_partidas')
      .update({
        gols_casa: golsCasa,
        gols_fora: golsFora,
        tipo_resultado: tipoResultado,
        vencedor_id: vencedorId,
        status: 'FINALIZADA'
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async atualizarJogadoresMataMata(
  id: string,
  jogadorCasaId: string,
  jogadorForaId: string
) {

  const { data, error } = await this.supabase
    .from('mata_mata_partidas')
    .update({
      jogador_casa_id: jogadorCasaId,
      jogador_fora_id: jogadorForaId
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}


  // =========================================
  // NOTÍCIAS
  // =========================================

    // =========================================
  // NOTÍCIAS
  // =========================================

  async listarNoticiasPublicadas(): Promise<Noticia[]> {

    const { data, error } = await this.supabase
      .from('noticias')
      .select('*')
      .eq('publicada', true)
      .order('numero', { ascending: false });

    if (error) {
      throw error;
    }

    return (data || []).map((noticia: any) => ({
      id: noticia.id,
      numero: noticia.numero,
      titulo: noticia.titulo,
      resumo: noticia.resumo,
      conteudo: noticia.conteudo,
      imagemUrl: noticia.imagem_url || undefined,
      categoria: noticia.categoria || undefined,
      tag: noticia.tag || undefined,
      destaque: noticia.destaque,
      publicada: noticia.publicada,
      publicadaEm: noticia.publicada_em || undefined,
      criadaEm: noticia.criada_em,
      atualizadaEm: noticia.atualizada_em || undefined
    }));

  }


  async listarNoticiasAdmin(): Promise<Noticia[]> {

    const { data, error } = await this.supabase
      .from('noticias')
      .select('*')
      .order('numero', { ascending: false });

    if (error) {
      throw error;
    }

    return (data || []).map((noticia: any) => ({
      id: noticia.id,
      numero: noticia.numero,
      titulo: noticia.titulo,
      resumo: noticia.resumo,
      conteudo: noticia.conteudo,
      imagemUrl: noticia.imagem_url || undefined,
      categoria: noticia.categoria || undefined,
      tag: noticia.tag || undefined,
      destaque: noticia.destaque,
      publicada: noticia.publicada,
      publicadaEm: noticia.publicada_em || undefined,
      criadaEm: noticia.criada_em,
      atualizadaEm: noticia.atualizada_em || undefined
    }));

  }


  async criarNoticia(noticia: {
    numero?: number;
    titulo: string;
    resumo: string;
    conteudo: string;
    imagem_url?: string | null;
    categoria?: string | null;
    tag?: string | null;
    destaque: boolean;
    publicada: boolean;
  }) {

    const { data, error } = await this.supabase
      .from('noticias')
      .insert([{
        numero: noticia.numero ?? null,
        titulo: noticia.titulo,
        resumo: noticia.resumo,
        conteudo: noticia.conteudo,
        imagem_url: noticia.imagem_url || null,
        categoria: noticia.categoria || null,
        tag: noticia.tag || null,
        destaque: noticia.destaque,
        publicada: noticia.publicada,
        publicada_em: noticia.publicada
          ? new Date().toISOString()
          : null
      }])
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }


  async atualizarNoticia(
    id: string,
    noticia: {
      titulo: string;
      resumo: string;
      conteudo: string;
      imagem_url?: string | null;
      categoria?: string | null;
      tag?: string | null;
      destaque: boolean;
      publicada: boolean;
    }
  ) {

    const { data, error } = await this.supabase
      .from('noticias')
      .update({
        titulo: noticia.titulo,
        resumo: noticia.resumo,
        conteudo: noticia.conteudo,
        imagem_url: noticia.imagem_url || null,
        categoria: noticia.categoria || null,
        tag: noticia.tag || null,
        destaque: noticia.destaque,
        publicada: noticia.publicada,
        publicada_em: noticia.publicada
          ? new Date().toISOString()
          : null,
        atualizada_em: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }


  async excluirNoticia(id: string) {

    const { error } = await this.supabase
      .from('noticias')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }

    return true;
  }


  async alternarPublicacaoNoticia(
    id: string,
    publicada: boolean
  ) {

    const { data, error } = await this.supabase
      .from('noticias')
      .update({
        publicada: publicada,
        publicada_em: publicada
          ? new Date().toISOString()
          : null,
        atualizada_em: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }
  

  async uploadImagemNoticia(file: File): Promise<string> {

  const extensao = file.name.split('.').pop()?.toLowerCase() || 'jpg';

  const nomeArquivo =
    `${crypto.randomUUID()}.${extensao}`;

  const caminho =
    `noticias/${nomeArquivo}`;

  const { error: uploadError } =
    await this.supabase
      .storage
      .from('news-images')
      .upload(caminho, file, {
        cacheControl: '3600',
        upsert: false
      });

  if (uploadError) {
    throw uploadError;
  }

  const { data } =
    this.supabase
      .storage
      .from('news-images')
      .getPublicUrl(caminho);

  return data.publicUrl;
}

async resetarCompeticao(): Promise<any> {

  const { data, error } = await this.supabase
    .rpc('resetar_competicao');

  if (error) {
    console.error('Erro ao resetar competição:', error);
    throw error;
  }

  return data;
}
}