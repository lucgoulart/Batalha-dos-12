import { Component, OnInit } from '@angular/core';

import { Jogador } from '../../../models/jogador';
import { Partida } from '../../../models/partida';
import { Resultado } from '../../../models/resultado';

import { SupabaseService } from '../../../services/supabase.service';


interface RodadaAdmin {

  numero: number;

  partidas: Partida[];

  aberta: boolean;

}


@Component({

  selector: 'app-resultados-admin',

  templateUrl: './resultados-admin.component.html',

  styleUrls: ['./resultados-admin.component.scss']

})
export class ResultadosAdminComponent implements OnInit {


  // =========================================================
  // DADOS DO CAMPEONATO
  // =========================================================

  jogadores: Jogador[] = [];

  partidas: Partida[] = [];

  rodadas: RodadaAdmin[] = [];

  resultados: Resultado[] = [];


  // =========================================================
  // PARTIDA SELECIONADA
  // =========================================================

  partidaSelecionada: Partida | null = null;


  // =========================================================
  // FORMULÁRIO DE RESULTADO
  // =========================================================

  golsCasa: number | null = null;

  golsFora: number | null = null;

  tipoResultado: 'NORMAL' | 'WO' = 'NORMAL';


  // =========================================================
  // CONTROLE
  // =========================================================

  carregando = true;

  salvando = false;


  // =========================================================
  // CONSTRUTOR
  // =========================================================

  constructor(

    private supabaseService: SupabaseService

  ) {}


  // =========================================================
  // INICIALIZAÇÃO
  // =========================================================

  async ngOnInit(): Promise<void> {

    await this.carregarDados();

  }


  // =========================================================
  // CARREGAR DADOS DO SUPABASE
  // =========================================================

  async carregarDados(): Promise<void> {

    try {

      this.carregando = true;


      // =====================================================
      // JOGADORES
      // =====================================================

      const jogadoresBanco =

        await this.supabaseService.listarJogadores();


      this.jogadores =
  jogadoresBanco.map((jogador: any) => ({

    id: jogador.id,

    numero: jogador.numero,

    nome: jogador.nome,

    whatsapp:
      jogador.whatsapp || '',

    userFifa:
      jogador.user_fifa || '',

    time:
      jogador.time || '',

    teamId:
      jogador.team_id || null,

    team:
      jogador.teams || null,

    pagamentoConfirmado:
      jogador.pagamento ?? false,

    ativo:
      jogador.ativo ?? true

  }));


      // =====================================================
      // PARTIDAS
      // =====================================================

      const partidasBanco =

        await this.supabaseService.listarPartidas();


      this.partidas =

        partidasBanco.map((partida: any) => ({

          id: partida.id,

          rodada: partida.rodada,

          jogadorCasaId:
            partida.jogador_casa_id,

          jogadorForaId:
            partida.jogador_fora_id,

          fase:
            partida.fase,

          data:
            partida.data || undefined,

          horario:
            partida.horario || undefined,

          golsCasa:
            partida.gols_casa ?? undefined,

          golsFora:
            partida.gols_fora ?? undefined,

          status:
            partida.status,

          tipoResultado:
            partida.tipo_resultado || undefined,

          vencedorId:
            partida.vencedor_id || undefined,

          comprovanteUrl:
            partida.comprovante_url || undefined

        }));


      // =====================================================
      // ORGANIZA RODADAS
      // =====================================================

      this.organizarRodadas();


    } catch (error) {

      console.error(

        'Erro ao carregar dados dos resultados:',

        error

      );

      alert(

        'Não foi possível carregar os dados do campeonato.'

      );


    } finally {

      this.carregando = false;

    }

  }


  // =========================================================
  // ORGANIZAR PARTIDAS POR RODADA
  // =========================================================

  organizarRodadas(): void {

    const mapa =

      new Map<number, Partida[]>();


    this.partidas

      .filter(partida =>

        partida.fase === 'PONTOS_CORRIDOS'

      )

      .forEach(partida => {


        if (!mapa.has(partida.rodada)) {

          mapa.set(

            partida.rodada,

            []

          );

        }


        mapa

          .get(partida.rodada)!

          .push(partida);

      });


    this.rodadas =

      Array

        .from(mapa.entries())

        .sort(

          (a, b) => a[0] - b[0]

        )

        .map(

          ([numero, partidas]) => ({

            numero,

            partidas,

            aberta: numero === 1

          })

        );

  }


  // =========================================================
  // ABRIR / FECHAR RODADA
  // =========================================================

  toggleRodada(numero: number): void {

    const rodada =

      this.rodadas.find(

        item => item.numero === numero

      );


    if (!rodada) {

      return;

    }


    rodada.aberta =

      !rodada.aberta;

  }


  // =========================================================
  // CONTAR PARTIDAS FINALIZADAS
  // =========================================================

  getPartidasFinalizadas(

    partidas: Partida[]

  ): number {

    return partidas.filter(

      partida =>

        partida.status === 'FINALIZADA'

    ).length;

  }


  // =========================================================
  // NÚMERO DA PARTIDA
  // =========================================================

  getNumeroPartida(

    id: string

  ): number {


    const partida =

      this.partidas.find(

        item => item.id === id

      );


    if (!partida) {

      return 0;

    }


    const partidasDaRodada =

      this.partidas

        .filter(item =>

          item.fase === partida.fase &&

          item.rodada === partida.rodada

        )

        .sort((a, b) => {

          const numeroA =

            this.partidas.indexOf(a);

          const numeroB =

            this.partidas.indexOf(b);

          return numeroA - numeroB;

        });


    const indice =

      partidasDaRodada.findIndex(

        item => item.id === id

      );


    return indice + 1;

  }


  // =========================================================
  // SELECIONAR PARTIDA
  // =========================================================

  selecionarPartida(

    partida: Partida

  ): void {


    this.partidaSelecionada =

      partida;


    // =====================================================
    // SE JÁ TEM RESULTADO
    // =====================================================

    if (

      partida.status === 'FINALIZADA'

    ) {


      this.golsCasa =

        partida.golsCasa ?? null;


      this.golsFora =

        partida.golsFora ?? null;


      this.tipoResultado =

        partida.tipoResultado === 'WO'

          ? 'WO'

          : 'NORMAL';


    }


    // =====================================================
    // PARTIDA SEM RESULTADO
    // =====================================================

    else {


      this.golsCasa =

        null;


      this.golsFora =

        null;


      this.tipoResultado =

        'NORMAL';

    }

  }


  // =========================================================
  // BUSCAR JOGADOR
  // =========================================================

  getJogador(

    id: string

  ): Jogador | undefined {

    return this.jogadores.find(

      jogador =>

        jogador.id === id

    );

  }


  // =========================================================
  // NOME DO JOGADOR
  // =========================================================

  getNomeJogador(

    id: string

  ): string {

    const jogador =

      this.getJogador(id);


    return jogador

      ? jogador.nome

      : 'Jogador não encontrado';

  }


  // =========================================================
  // TIME DO JOGADOR
  // =========================================================

  getTimeJogador(

    id: string

  ): string {

    const jogador =

      this.getJogador(id);


    return jogador

      ? jogador.time

      : '-';

  }


  // =========================================================
  // SALVAR RESULTADO
  // =========================================================

  async salvarResultado(): Promise<void> {


    // =====================================================
    // VERIFICA PARTIDA
    // =====================================================

    if (!this.partidaSelecionada) {

      alert(

        'Selecione uma partida.'

      );

      return;

    }


    // =====================================================
    // VERIFICA PLACAR
    // =====================================================

    if (

      this.golsCasa === null ||

      this.golsFora === null

    ) {

      alert(

        'Informe o placar da partida.'

      );

      return;

    }


    // =====================================================
    // VERIFICA PLACAR NEGATIVO
    // =====================================================

    if (

      this.golsCasa < 0 ||

      this.golsFora < 0

    ) {

      alert(

        'O placar não pode ser negativo.'

      );

      return;

    }


    // =====================================================
    // VERIFICA EMPATE NO MATA-MATA
    // =====================================================

    if (

      this.partidaSelecionada.fase !==

        'PONTOS_CORRIDOS'

      &&

      this.golsCasa ===

        this.golsFora

    ) {

      alert(

        'Partidas do mata-mata não podem terminar empatadas.\n\n' +

        'A partida deverá ser remarcada até que exista um vencedor.'

      );

      return;

    }


    // =====================================================
    // DEFINE VENCEDOR
    // =====================================================

    let vencedorId:

      string | null = null;


    if (

      this.golsCasa >

      this.golsFora

    ) {

      vencedorId =

        this.partidaSelecionada

          .jogadorCasaId;

    }


    else if (

      this.golsFora >

      this.golsCasa

    ) {

      vencedorId =

        this.partidaSelecionada

          .jogadorForaId;

    }


    // =====================================================
    // SALVANDO
    // =====================================================

    try {


      this.salvando =

        true;


      // ===================================================
      // SALVA DIRETAMENTE NO SUPABASE
      // ===================================================

      const partidaAtualizada =

        await this.supabaseService

          .atualizarResultadoPartida(

            this.partidaSelecionada.id,

            this.golsCasa,

            this.golsFora,

            this.tipoResultado,

            vencedorId

          );


      // ===================================================
      // ATUALIZA OBJETO LOCAL
      // ===================================================

      this.partidaSelecionada.golsCasa =

        partidaAtualizada.gols_casa;


      this.partidaSelecionada.golsFora =

        partidaAtualizada.gols_fora;


      this.partidaSelecionada.vencedorId =

        partidaAtualizada.vencedor_id;


      this.partidaSelecionada.tipoResultado =

        partidaAtualizada.tipo_resultado;


      this.partidaSelecionada.status =

        partidaAtualizada.status;


      // ===================================================
      // FEEDBACK
      // ===================================================

      alert(

        'Resultado registrado com sucesso!'

      );


      // ===================================================
      // FECHA PAINEL
      // ===================================================

      this.fecharPainel();


    } catch (error) {


      console.error(

        'Erro ao salvar resultado:',

        error

      );


      alert(

        'Não foi possível salvar o resultado. Verifique o console.'

      );


    } finally {


      this.salvando =

        false;

    }

  }


  // =========================================================
  // FECHAR PAINEL
  // =========================================================

  fecharPainel(): void {


    this.partidaSelecionada =

      null;


    this.golsCasa =

      null;


    this.golsFora =

      null;


    this.tipoResultado =

      'NORMAL';

  }


  // =========================================================
  // RECARREGAR DADOS
  // =========================================================

  async recarregarDados(): Promise<void> {

    await this.carregarDados();

  }

}