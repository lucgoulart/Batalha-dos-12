import { Component, OnInit } from '@angular/core';
import { Jogador } from '../../models/jogador';
import { Partida } from '../../models/partida';
import { SupabaseService } from '../../services/supabase.service';

interface UltimoResultado {
  tipo: 'VITORIA' | 'EMPATE' | 'DERROTA';
}

interface JogadorClassificacao {
  jogador: Jogador;

  posicao: number;

  pontos: number;
  jogos: number;
  vitorias: number;
  empates: number;
  derrotas: number;

  golsMarcados: number;
  golsContra: number;
  saldoGols: number;

  ultimos5: UltimoResultado[];
}

@Component({
  selector: 'app-classificacao-geral',
  templateUrl: './classificacao-geral.component.html',
  styleUrls: ['./classificacao-geral.component.scss']
})
export class ClassificacaoGeralComponent implements OnInit {

  jogadores: Jogador[] = [];
  partidas: Partida[] = [];

  classificacao: JogadorClassificacao[] = [];

  carregando = true;
  erro = '';
  

  constructor(
    private supabaseService: SupabaseService
  ) {}

  async ngOnInit(): Promise<void> {
    await this.carregarClassificacao();
  }

  async carregarClassificacao(): Promise<void> {

    this.carregando = true;
    this.erro = '';

    try {

      const [jogadores, partidas] = await Promise.all([
        this.supabaseService.listarJogadores(),
        this.supabaseService.listarPartidas()
      ]);

      /*
       * ============================================
       * JOGADORES
       * ============================================
       */
        this.jogadores = (jogadores || [])
          .filter((jogador: any) => jogador.ativo)
          .map((jogador: any) => {

            const jogadorNormalizado: any = {

              ...jogador,

              // Converte o relacionamento do Supabase
              // de "teams" para "team"
              team: jogador.teams || null,

              // Mantém o ID do time
              teamId:
                jogador.team_id ||
                jogador.teamId ||
                jogador.teams?.id ||
                null

            };

            return jogadorNormalizado;

          }) as Jogador[];

      /*
       * ============================================
       * PARTIDAS
       * ============================================
       *
       * O Supabase retorna os campos em snake_case:
       *
       * jogador_casa_id
       * jogador_fora_id
       * gols_casa
       * gols_fora
       * vencedor_id
       * tipo_resultado
       *
       * A aplicação utiliza camelCase.
       *
       * Portanto normalizamos aqui.
       */

      this.partidas = (partidas || []).map((partida: any) => {

        return {
          ...partida,

          jogadorCasaId:
            partida.jogadorCasaId ??
            partida.jogador_casa_id,

          jogadorForaId:
            partida.jogadorForaId ??
            partida.jogador_fora_id,

          golsCasa:
            partida.golsCasa ??
            partida.gols_casa,

          golsFora:
            partida.golsFora ??
            partida.gols_fora,

          vencedorId:
            partida.vencedorId ??
            partida.vencedor_id,

          tipoResultado:
            partida.tipoResultado ??
            partida.tipo_resultado

        } as Partida;

      });

      /*
       * DEBUG
       */

      console.log('JOGADORES RECEBIDOS:', this.jogadores);
      console.log('PARTIDAS RECEBIDAS:', this.partidas);

      console.log(
        'PARTIDAS FINALIZADAS:',
        this.partidas.filter(
          partida => partida.status === 'FINALIZADA'
        )
      );

      /*
       * ============================================
       * CALCULA CLASSIFICAÇÃO
       * ============================================
       */

      this.calcularClassificacao();

      console.log(
        'Classificação atualizada:',
        this.classificacao
      );

      await this.inicializarMataMata();

    } catch (error) {

      console.error(
        'Erro ao carregar classificação:',
        error
      );

      this.erro =
        'Não foi possível carregar a classificação.';

    } finally {

      this.carregando = false;

    }

  }

  /*
   * ============================================
   * CALCULAR CLASSIFICAÇÃO
   * ============================================
   */

  private calcularClassificacao(): void {

    const jogadoresClassificacao: JogadorClassificacao[] =
      this.jogadores.map(jogador => {

        const estatisticas: JogadorClassificacao = {

          jogador,

          posicao: 0,

          pontos: 0,
          jogos: 0,
          vitorias: 0,
          empates: 0,
          derrotas: 0,

          golsMarcados: 0,
          golsContra: 0,
          saldoGols: 0,

          ultimos5: []

        };

        /*
         * Todas as partidas finalizadas
         * desse jogador.
         */

        const partidasJogador = this.partidas
          .filter(partida =>
            partida.status === 'FINALIZADA' &&
            (
              partida.jogadorCasaId === jogador.id ||
              partida.jogadorForaId === jogador.id
            )
          )
          .sort((a, b) => {

            const dataA =
              this.obterDataPartida(a);

            const dataB =
              this.obterDataPartida(b);

            return dataA.getTime() - dataB.getTime();

          });

        /*
         * Processa cada partida.
         */

        for (const partida of partidasJogador) {

          this.processarPartida(
            estatisticas,
            partida
          );

        }

        /*
         * Saldo de gols.
         */

        estatisticas.saldoGols =
          estatisticas.golsMarcados -
          estatisticas.golsContra;

        /*
         * Últimos 5 resultados.
         *
         * Do mais recente para o mais antigo.
         */

        estatisticas.ultimos5 =
          partidasJogador
            .slice(-5)
            .reverse()
            .map(partida =>
              this.obterResultadoJogador(
                jogador.id,
                partida
              )
            );

        return estatisticas;

      });

    /*
     * ============================================
     * ORDENAÇÃO
     * ============================================
     *
     * 1. Pontos
     * 2. Vitórias
     * 3. Saldo de gols
     * 4. Gols marcados
     * 5. Confronto direto
     * 6. Nome
     */

    jogadoresClassificacao.sort((a, b) => {

      if (b.pontos !== a.pontos) {
        return b.pontos - a.pontos;
      }

      if (b.vitorias !== a.vitorias) {
        return b.vitorias - a.vitorias;
      }

      if (b.saldoGols !== a.saldoGols) {
        return b.saldoGols - a.saldoGols;
      }

      if (b.golsMarcados !== a.golsMarcados) {
        return b.golsMarcados - a.golsMarcados;
      }

      return this.desempateConfrontoDireto(a, b);

    });

    /*
     * Define posição.
     */

    jogadoresClassificacao.forEach(
      (jogador, index) => {

        jogador.posicao = index + 1;

      }
    );

    this.classificacao =
      jogadoresClassificacao;

  }

  /*
   * ============================================
   * PROCESSAR PARTIDA
   * ============================================
   */

  private processarPartida(
    estatisticas: JogadorClassificacao,
    partida: Partida
  ): void {

    const jogadorId =
      estatisticas.jogador.id;

    const ehCasa =
      partida.jogadorCasaId === jogadorId;

    const golsCasa =
      Number(partida.golsCasa ?? 0);

    const golsFora =
      Number(partida.golsFora ?? 0);

    const golsMarcados =
      ehCasa
        ? golsCasa
        : golsFora;

    const golsSofridos =
      ehCasa
        ? golsFora
        : golsCasa;

    /*
     * Jogos
     */

    estatisticas.jogos++;

    /*
     * Gols
     */

    estatisticas.golsMarcados +=
      golsMarcados;

    estatisticas.golsContra +=
      golsSofridos;

    /*
     * ==========================================
     * VITÓRIA
     * ==========================================
     */

    if (partida.vencedorId === jogadorId) {

      estatisticas.vitorias++;

      estatisticas.pontos += 3;

      return;

    }

    /*
     * ==========================================
     * EMPATE
     * ==========================================
     */

    const empateNormal =
      partida.tipoResultado !== 'WO' &&
      golsCasa === golsFora;

    if (empateNormal) {

      estatisticas.empates++;

      estatisticas.pontos += 1;

      return;

    }

    /*
     * ==========================================
     * DERROTA
     * ==========================================
     */

    estatisticas.derrotas++;

  }

  /*
   * ============================================
   * RESULTADO DO JOGADOR
   * ============================================
   */

  private obterResultadoJogador(
    jogadorId: string,
    partida: Partida
  ): UltimoResultado {

    /*
     * Vitória
     */

    if (
      partida.vencedorId === jogadorId
    ) {

      return {
        tipo: 'VITORIA'
      };

    }

    const golsCasa =
      Number(partida.golsCasa ?? 0);

    const golsFora =
      Number(partida.golsFora ?? 0);

    /*
     * Empate
     */

    if (
      partida.tipoResultado !== 'WO' &&
      golsCasa === golsFora
    ) {

      return {
        tipo: 'EMPATE'
      };

    }

    /*
     * Derrota
     */

    return {
      tipo: 'DERROTA'
    };

  }

  /*
   * ============================================
   * DATA DA PARTIDA
   * ============================================
   */

  private obterDataPartida(
    partida: Partida
  ): Date {

    /*
     * Se existir data cadastrada.
     */

    if (partida.data) {

      const data =
        new Date(partida.data);

      if (!isNaN(data.getTime())) {
        return data;
      }

    }

    /*
     * Fallback utilizando rodada.
     */

    const dataRodada =
      new Date(2026, 0, 1);

    dataRodada.setDate(
      dataRodada.getDate() +
      (partida.rodada || 0)
    );

    return dataRodada;

  }

  /*
   * ============================================
   * CONFRONTO DIRETO
   * ============================================
   */

  private desempateConfrontoDireto(
    a: JogadorClassificacao,
    b: JogadorClassificacao
  ): number {

    const partidasDiretas =
      this.partidas.filter(partida =>

        partida.status === 'FINALIZADA' &&

        (
          (
            partida.jogadorCasaId ===
              a.jogador.id &&

            partida.jogadorForaId ===
              b.jogador.id
          ) ||

          (
            partida.jogadorCasaId ===
              b.jogador.id &&

            partida.jogadorForaId ===
              a.jogador.id
          )
        )

      );

    let pontosA = 0;
    let pontosB = 0;

    let saldoA = 0;
    let saldoB = 0;

    let golsA = 0;
    let golsB = 0;

    for (const partida of partidasDiretas) {

      const golsCasa =
        Number(partida.golsCasa ?? 0);

      const golsFora =
        Number(partida.golsFora ?? 0);

      const aEmCasa =
        partida.jogadorCasaId ===
        a.jogador.id;

      const golsJogadorA =
        aEmCasa
          ? golsCasa
          : golsFora;

      const golsJogadorB =
        aEmCasa
          ? golsFora
          : golsCasa;

      golsA += golsJogadorA;
      golsB += golsJogadorB;

      saldoA +=
        golsJogadorA -
        golsJogadorB;

      saldoB +=
        golsJogadorB -
        golsJogadorA;

      /*
       * Vitória A
       */

      if (
        partida.vencedorId ===
        a.jogador.id
      ) {

        pontosA += 3;

      }

      /*
       * Vitória B
       */

      else if (
        partida.vencedorId ===
        b.jogador.id
      ) {

        pontosB += 3;

      }

      /*
       * Empate
       */

      else if (
        partida.tipoResultado !== 'WO' &&
        golsCasa === golsFora
      ) {

        pontosA++;
        pontosB++;

      }

    }

    /*
     * Pontos no confronto direto
     */

    if (pontosA !== pontosB) {

      return pontosB - pontosA;

    }

    /*
     * Saldo no confronto direto
     */

    if (saldoA !== saldoB) {

      return saldoB - saldoA;

    }

    /*
     * Gols no confronto direto
     */

    if (golsA !== golsB) {

      return golsB - golsA;

    }

    /*
     * Último critério:
     * ordem alfabética.
     */

    return a.jogador.nome.localeCompare(
      b.jogador.nome
    );

  }

  /*
   * ============================================
   * GETTERS UTILIZADOS PELO HTML
   * ============================================
   */

  get totalJogadores(): number {
    return this.classificacao.length;
  }

  get classificados(): JogadorClassificacao[] {
    return this.classificacao.slice(0, 8);
  }

  get eliminados(): JogadorClassificacao[] {
    return this.classificacao.slice(8);
  }

  get jogadorPrimeiro():
    JogadorClassificacao | undefined {

    return this.classificacao[0];

  }

  get jogadorSegundo():
    JogadorClassificacao | undefined {

    return this.classificacao[1];

  }

  get jogadorTerceiro():
    JogadorClassificacao | undefined {

    return this.classificacao[2];

  }

  get jogadorQuarto():
    JogadorClassificacao | undefined {

    return this.classificacao[3];

  }

  get jogadorQuinto():
    JogadorClassificacao | undefined {

    return this.classificacao[4];

  }

  get jogadorSexto():
    JogadorClassificacao | undefined {

    return this.classificacao[5];

  }

  get jogadorSetimo():
    JogadorClassificacao | undefined {

    return this.classificacao[6];

  }

  get jogadorOitavo():
    JogadorClassificacao | undefined {

    return this.classificacao[7];

  }

  /*
   * ============================================
   * RESULTADOS
   * ============================================
   */

  classeResultado(
    resultado: UltimoResultado
  ): string {

    switch (resultado.tipo) {

      case 'VITORIA':
        return 'win';

      case 'EMPATE':
        return 'draw';

      case 'DERROTA':
        return 'loss';

      default:
        return '';

    }

  }

  simboloResultado(
    resultado: UltimoResultado
  ): string {

    switch (resultado.tipo) {

      case 'VITORIA':
        return '✓';

      case 'EMPATE':
        return '—';

      case 'DERROTA':
        return 'X';

      default:
        return '';

    }

  }

  nomeResultado(
    resultado: UltimoResultado
  ): string {

    switch (resultado.tipo) {

      case 'VITORIA':
        return 'Vitória';

      case 'EMPATE':
        return 'Empate';

      case 'DERROTA':
        return 'Derrota';

      default:
        return '';

    }

  }

  /*
   * ============================================
   * CLASSE DO CONFRONTO
   * ============================================
   */

  classeConfronto(
    posicao: number
  ): string {

    if (
      posicao === 1 ||
      posicao === 8
    ) {

      return 'match-1';

    }

    if (
      posicao === 2 ||
      posicao === 7
    ) {

      return 'match-2';

    }

    if (
      posicao === 3 ||
      posicao === 6
    ) {

      return 'match-3';

    }

    if (
      posicao === 4 ||
      posicao === 5
    ) {

      return 'match-4';

    }

    return '';

  }

  /*
 * ============================================
 * CONTROLE DE FASE
 * ============================================
 */

/**
 * Partidas da fase de pontos corridos.
 */
get partidasPontosCorridos(): Partida[] {

  return this.partidas.filter(partida =>
    partida.fase === 'PONTOS_CORRIDOS'
  );

}


/**
 * Verifica se todas as partidas dos
 * pontos corridos foram finalizadas.
 *
 * Para 12 jogadores:
 *
 * 12 × 11 ÷ 2 = 66 partidas
 */
get pontosCorridosFinalizados(): boolean {

  const totalEsperado = 66;

  const partidasPontosCorridos =
    this.partidasPontosCorridos;

  if (
    partidasPontosCorridos.length !==
    totalEsperado
  ) {

    return false;

  }

  return partidasPontosCorridos.every(
    partida =>
      partida.status === 'FINALIZADA'
  );

}

get mataMataAtivo(): boolean {

  // return true;

  return this.pontosCorridosFinalizados;

}

/*
 * ============================================
 * INICIALIZAR MATA-MATA
 * ============================================
 */

private async inicializarMataMata(): Promise<void> {

  try {

    console.log('🔵 INICIANDO CRIAÇÃO DO MATA-MATA');

    /*
     * Verifica se já existem partidas no banco.
     */

    const partidasExistentes =
      await this.supabaseService.listarMataMataPartidas();

    console.log(
      '🔵 PARTIDAS MATA-MATA EXISTENTES:',
      partidasExistentes
    );

    /*
     * Se já existem, não cria novamente.
     */

    if (partidasExistentes.length > 0) {

      console.log(
        '🟡 Mata-mata já existe. Não será recriado.'
      );

      return;
    }

    /*
     * Pega os 8 primeiros da classificação.
     */

    const classificados =
      this.classificacao.slice(0, 8);

    console.log(
      '🟢 CLASSIFICADOS PARA O MATA-MATA:',
      classificados
    );

    /*
     * Precisamos de exatamente 8 jogadores.
     */

    if (classificados.length < 8) {

      console.warn(
        '🔴 Menos de 8 jogadores classificados.'
      );

      return;
    }

    /*
     * ==========================================
     * CRIA AS 7 PARTIDAS
     * ==========================================
     */

    const partidas = [

      // QF 01 — 1º × 8º
      {
        fase: 'QUARTAS',
        numero_partida: 1,
        jogador_casa_id: classificados[0].jogador.id,
        jogador_fora_id: classificados[7].jogador.id,
        status: 'AGUARDANDO',
        partida_origem_1_id: null,
        partida_origem_2_id: null
      },

      // QF 02 — 4º × 5º
      {
        fase: 'QUARTAS',
        numero_partida: 2,
        jogador_casa_id: classificados[3].jogador.id,
        jogador_fora_id: classificados[4].jogador.id,
        status: 'AGUARDANDO',
        partida_origem_1_id: null,
        partida_origem_2_id: null
      },

      // QF 03 — 2º × 7º
      {
        fase: 'QUARTAS',
        numero_partida: 3,
        jogador_casa_id: classificados[1].jogador.id,
        jogador_fora_id: classificados[6].jogador.id,
        status: 'AGUARDANDO',
        partida_origem_1_id: null,
        partida_origem_2_id: null
      },

      // QF 04 — 3º × 6º
      {
        fase: 'QUARTAS',
        numero_partida: 4,
        jogador_casa_id: classificados[2].jogador.id,
        jogador_fora_id: classificados[5].jogador.id,
        status: 'AGUARDANDO',
        partida_origem_1_id: null,
        partida_origem_2_id: null
      },

      // SF 01
      {
        fase: 'SEMIFINAL',
        numero_partida: 5,
        jogador_casa_id: null,
        jogador_fora_id: null,
        status: 'AGUARDANDO',
        partida_origem_1_id: null,
        partida_origem_2_id: null
      },

      // SF 02
      {
        fase: 'SEMIFINAL',
        numero_partida: 6,
        jogador_casa_id: null,
        jogador_fora_id: null,
        status: 'AGUARDANDO',
        partida_origem_1_id: null,
        partida_origem_2_id: null
      },

      // FINAL
      {
        fase: 'FINAL',
        numero_partida: 7,
        jogador_casa_id: null,
        jogador_fora_id: null,
        status: 'AGUARDANDO',
        partida_origem_1_id: null,
        partida_origem_2_id: null
      }

    ];

    console.log(
      '🟢 PARTIDAS QUE SERÃO INSERIDAS:',
      partidas
    );

    /*
     * ==========================================
     * INSERT NO SUPABASE
     * ==========================================
     */

    const resultado =
      await this.supabaseService
        .criarMataMataPartidas(partidas);

    console.log(
      '✅ MATA-MATA CRIADO:',
      resultado
    );

  } catch (error) {

    console.error(
      '🔴 ERRO AO CRIAR MATA-MATA:',
      error
    );

  }

}
  /*
   * ============================================
   * ATUALIZAR
   * ============================================
   */

  async atualizar(): Promise<void> {

    await this.carregarClassificacao();

  }

}