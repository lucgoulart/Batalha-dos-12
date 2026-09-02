import {
  Component,
  Input,
  OnChanges,
  SimpleChanges
} from '@angular/core';

import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-mata-mata',
  templateUrl: './mata-mata.component.html',
  styleUrls: ['./mata-mata.component.scss']
})
export class MataMataComponent implements OnChanges {

  imagemCampeao = 'assets/batalhados12.jpeg';

  whatsappPremiacaoUrl =
    'https://wa.me/5511993818546?text=Olá!%20Sou%20o%20campeão%20da%20F12%20FIFA%2026%20League%20e%20vim%20falar%20sobre%20a%20premiação.';
  ehAdmin = false;

  @Input()
  classificacao: any[] = [];

  carregando = false;
  erro = '';

  /*
   * ============================================
   * PARTIDAS DO BANCO
   * ============================================
   */

  partidasBanco: any[] = [];

  partidaQf1: any = null;
  partidaQf2: any = null;
  partidaQf3: any = null;
  partidaQf4: any = null;

  partidaSf1: any = null;
  partidaSf2: any = null;

  partidaFinal: any = null;


  /*
   * ============================================
   * QUARTAS DE FINAL
   * ============================================
   */

  qf1: any = null;
  qf2: any = null;
  qf3: any = null;
  qf4: any = null;

  placarQf1 = {
    jogador1: null as number | null,
    jogador2: null as number | null
  };

  placarQf2 = {
    jogador1: null as number | null,
    jogador2: null as number | null
  };

  placarQf3 = {
    jogador1: null as number | null,
    jogador2: null as number | null
  };

  placarQf4 = {
    jogador1: null as number | null,
    jogador2: null as number | null
  };


  /*
   * ============================================
   * SEMIFINAIS
   * ============================================
   */

  semifinal1: any = null;
  semifinal2: any = null;

  placarSf1 = {
    jogador1: null as number | null,
    jogador2: null as number | null
  };

  placarSf2 = {
    jogador1: null as number | null,
    jogador2: null as number | null
  };


  /*
   * ============================================
   * FINAL
   * ============================================
   */

  finalJogador1: any = null;
  finalJogador2: any = null;

  placarFinal = {
    jogador1: null as number | null,
    jogador2: null as number | null
  };


  /*
   * ============================================
   * CAMPEÃO
   * ============================================
   */

  campeao: any = null;


  constructor(
    private supabaseService: SupabaseService
  ) {}


  /*
   * ============================================
   * INPUT
   * ============================================
   */

  async ngOnChanges(changes: SimpleChanges): Promise<void> {

    if (
      changes['classificacao'] &&
      this.classificacao?.length >= 8
    ) {
      await this.verificarAdmin();

      await this.inicializarMataMata();

    }

  }

  private async verificarAdmin(): Promise<void> {

  try {

    const session =
      await this.supabaseService.getSession();

    this.ehAdmin =
      !!session.data.session;

    console.log(
      'Usuário possui sessão:',
      this.ehAdmin
    );

  } catch (error) {

    console.error(
      'Erro ao verificar sessão:',
      error
    );

    this.ehAdmin = false;

  }

}


  /*
   * ============================================
   * INICIALIZA MATA-MATA
   * ============================================
   */

  private async inicializarMataMata(): Promise<void> {

    if (this.carregando) {
      return;
    }

    this.carregando = true;
    this.erro = '';

    try {

      console.log(
        'Classificação recebida pelo mata-mata:',
        this.classificacao
      );

      /*
       * Busca as partidas que já existem
       * no banco.
       */

      const partidas =
        await this.supabaseService.listarMataMataPartidas();

      this.partidasBanco = partidas || [];

      console.log(
        'Partidas de mata-mata encontradas:',
        this.partidasBanco
      );


      /*
       * Se já existem partidas,
       * carregamos elas.
       */

      if (this.partidasBanco.length > 0) {

        this.carregarPartidasExistentes();

        return;

      }


      /*
       * Caso contrário,
       * criamos o chaveamento.
       */

      await this.criarChaveamento();

    } catch (error) {

      console.error(
        'Erro ao inicializar mata-mata:',
        error
      );

      this.erro =
        'Não foi possível inicializar o mata-mata.';

    } finally {

      this.carregando = false;

    }

  }


  /*
   * ============================================
   * CRIA CHAVEAMENTO
   * ============================================
   */

  private async criarChaveamento(): Promise<void> {

    const classificados =
      this.classificacao.slice(0, 8);

    if (classificados.length < 8) {

      console.warn(
        'Ainda não existem 8 classificados.'
      );

      return;

    }


    /*
     * ==========================================
     * CLASSIFICADOS
     * ==========================================
     */

    const jogador1 =
      this.obterIdJogador(classificados[0]);

    const jogador2 =
      this.obterIdJogador(classificados[1]);

    const jogador3 =
      this.obterIdJogador(classificados[2]);

    const jogador4 =
      this.obterIdJogador(classificados[3]);

    const jogador5 =
      this.obterIdJogador(classificados[4]);

    const jogador6 =
      this.obterIdJogador(classificados[5]);

    const jogador7 =
      this.obterIdJogador(classificados[6]);

    const jogador8 =
      this.obterIdJogador(classificados[7]);


    console.log(
      '8 classificados:',
      {
        jogador1,
        jogador2,
        jogador3,
        jogador4,
        jogador5,
        jogador6,
        jogador7,
        jogador8
      }
    );


    /*
     * ==========================================
     * CRIA AS 7 PARTIDAS
     * ==========================================
     */

    const partidas = [

      /*
       * QF 01
       * 1º × 8º
       */

      {
        fase: 'QUARTAS',
        numero_partida: 1,

        jogador_casa_id: jogador1,
        jogador_fora_id: jogador8,

        status: 'AGUARDANDO'
      },


      /*
       * QF 02
       * 4º × 5º
       */

      {
        fase: 'QUARTAS',
        numero_partida: 2,

        jogador_casa_id: jogador4,
        jogador_fora_id: jogador5,

        status: 'AGUARDANDO'
      },


      /*
       * QF 03
       * 2º × 7º
       */

      {
        fase: 'QUARTAS',
        numero_partida: 3,

        jogador_casa_id: jogador2,
        jogador_fora_id: jogador7,

        status: 'AGUARDANDO'
      },


      /*
       * QF 04
       * 3º × 6º
       */

      {
        fase: 'QUARTAS',
        numero_partida: 4,

        jogador_casa_id: jogador3,
        jogador_fora_id: jogador6,

        status: 'AGUARDANDO'
      },


      /*
       * SF 01
       * vencedor QF1 × vencedor QF2
       */

      {
        fase: 'SEMIFINAL',
        numero_partida: 5,

        jogador_casa_id: null,
        jogador_fora_id: null,

        status: 'AGUARDANDO',

        partida_origem_1_id: null,
        partida_origem_2_id: null
      },


      /*
       * SF 02
       * vencedor QF3 × vencedor QF4
       */

      {
        fase: 'SEMIFINAL',
        numero_partida: 6,

        jogador_casa_id: null,
        jogador_fora_id: null,

        status: 'AGUARDANDO',

        partida_origem_1_id: null,
        partida_origem_2_id: null
      },


      /*
       * FINAL
       * vencedor SF1 × vencedor SF2
       */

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
      'Criando partidas:',
      partidas
    );


    /*
     * Insere tudo no Supabase.
     */

    const criadas =
      await this.supabaseService.criarMataMataPartidas(
        partidas
      );


    this.partidasBanco =
      criadas || [];


    console.log(
      'Partidas criadas no Supabase:',
      this.partidasBanco
    );


    /*
     * Carrega os registros criados.
     */

    this.carregarPartidasExistentes();

  }


  /*
   * ============================================
   * CARREGA PARTIDAS EXISTENTES
   * ============================================
   */

  private carregarPartidasExistentes(): void {

    this.partidaQf1 =
      this.encontrarPartida(1);

    this.partidaQf2 =
      this.encontrarPartida(2);

    this.partidaQf3 =
      this.encontrarPartida(3);

    this.partidaQf4 =
      this.encontrarPartida(4);

    this.partidaSf1 =
      this.encontrarPartida(5);

    this.partidaSf2 =
      this.encontrarPartida(6);

    this.partidaFinal =
      this.encontrarPartida(7);


    /*
     * ==========================================
     * RECUPERA RESULTADOS
     * ==========================================
     */

    this.carregarResultadoPartida(
      this.partidaQf1,
      this.placarQf1
    );

    this.carregarResultadoPartida(
      this.partidaQf2,
      this.placarQf2
    );

    this.carregarResultadoPartida(
      this.partidaQf3,
      this.placarQf3
    );

    this.carregarResultadoPartida(
      this.partidaQf4,
      this.placarQf4
    );

    this.carregarResultadoPartida(
      this.partidaSf1,
      this.placarSf1
    );

    this.carregarResultadoPartida(
      this.partidaSf2,
      this.placarSf2
    );

    this.carregarResultadoPartida(
      this.partidaFinal,
      this.placarFinal
    );


    /*
     * Monta jogadores das partidas.
     */

    this.qf1 =
      this.obterJogadorPorId(
        this.partidaQf1?.jogador_casa_id
      );

    this.qf2 =
      this.obterJogadorPorId(
        this.partidaQf2?.jogador_casa_id
      );

    this.qf3 =
      this.obterJogadorPorId(
        this.partidaQf3?.jogador_casa_id
      );

    this.qf4 =
      this.obterJogadorPorId(
        this.partidaQf4?.jogador_casa_id
      );


    /*
     * Reconstroi as fases seguintes.
     */

    this.reconstruirClassificacaoDoBanco();

  }


  /*
   * ============================================
   * ENCONTRA PARTIDA
   * ============================================
   */

  private encontrarPartida(
    numero: number
  ): any | null {

    return this.partidasBanco.find(
      partida =>
        Number(partida.numero_partida) === numero
    ) || null;

  }


  /*
   * ============================================
   * CARREGA PLACAR
   * ============================================
   */

  private carregarResultadoPartida(
    partida: any,
    placar: {
      jogador1: number | null;
      jogador2: number | null;
    }
  ): void {

    if (!partida) {
      return;
    }

    placar.jogador1 =
      partida.gols_casa ??
      null;

    placar.jogador2 =
      partida.gols_fora ??
      null;

  }


  /*
   * ============================================
   * RECONSTRÓI FASES
   * ============================================
   */

  private reconstruirClassificacaoDoBanco(): void {

    /*
     * QF1
     */

    const vencedorQf1 =
      this.obterVencedorBanco(
        this.partidaQf1
      );

    /*
     * QF2
     */

    const vencedorQf2 =
      this.obterVencedorBanco(
        this.partidaQf2
      );

    /*
     * QF3
     */

    const vencedorQf3 =
      this.obterVencedorBanco(
        this.partidaQf3
      );

    /*
     * QF4
     */

    const vencedorQf4 =
      this.obterVencedorBanco(
        this.partidaQf4
      );


    if (vencedorQf1) {

      this.semifinal1 = {
        jogador1: vencedorQf1
      };

    }

    if (vencedorQf2) {

      this.semifinal1 = {
        ...(this.semifinal1 || {}),
        jogador2: vencedorQf2
      };

    }


    if (vencedorQf3) {

      this.semifinal2 = {
        jogador1: vencedorQf3
      };

    }

    if (vencedorQf4) {

      this.semifinal2 = {
        ...(this.semifinal2 || {}),
        jogador2: vencedorQf4
      };

    }


    /*
     * Semifinais
     */

    const vencedorSf1 =
      this.obterVencedorBanco(
        this.partidaSf1
      );

    const vencedorSf2 =
      this.obterVencedorBanco(
        this.partidaSf2
      );


    this.finalJogador1 =
      vencedorSf1;

    this.finalJogador2 =
      vencedorSf2;


    /*
     * Campeão
     */

        this.campeao =
      this.obterVencedorBanco(
        this.partidaFinal
      );

    /*
    * Se já existe campeão no banco,
    * abre automaticamente o popup.
    */

    if (this.campeao) {
      this.popupCampeaoAberto = true;
    }

  }


  /*
   * ============================================
   * OBTÉM VENCEDOR DO BANCO
   * ============================================
   */

  private obterVencedorBanco(
    partida: any
  ): any | null {

    if (
      !partida ||
      !partida.vencedor_id
    ) {

      return null;

    }

    return this.obterJogadorPorId(
      partida.vencedor_id
    );

  }


  /*
   * ============================================
   * OBTÉM JOGADOR
   * ============================================
   */

  private obterJogadorPorId(
    id: string | null | undefined
  ): any | null {

    if (!id) {
      return null;
    }

    return this.classificacao.find(
      jogador =>
        this.obterIdJogador(jogador) === id
    ) || null;

  }


  /*
   * ============================================
   * ID DO JOGADOR
   * ============================================
   */

  private obterIdJogador(
    jogador: any
  ): string | null {

    return (
      jogador?.jogador?.id ||
      jogador?.id ||
      null
    );

  }


  /*
   * ============================================
   * CLASSIFICADOS
   * ============================================
   */

  get jogadorPrimeiro(): any {
    return this.classificacao?.[0] || null;
  }

  get jogadorSegundo(): any {
    return this.classificacao?.[1] || null;
  }

  get jogadorTerceiro(): any {
    return this.classificacao?.[2] || null;
  }

  get jogadorQuarto(): any {
    return this.classificacao?.[3] || null;
  }

  get jogadorQuinto(): any {
    return this.classificacao?.[4] || null;
  }

  get jogadorSexto(): any {
    return this.classificacao?.[5] || null;
  }

  get jogadorSetimo(): any {
    return this.classificacao?.[6] || null;
  }

  get jogadorOitavo(): any {
    return this.classificacao?.[7] || null;
  }


  /*
   * ============================================
   * ADVERSÁRIOS
   * ============================================
   */

  get qf1Adversario(): any {
    return this.jogadorOitavo;
  }

  get qf2Adversario(): any {
    return this.jogadorQuinto;
  }

  get qf3Adversario(): any {
    return this.jogadorSetimo;
  }

  get qf4Adversario(): any {
    return this.jogadorSexto;
  }


  /*
   * ============================================
   * CONFIRMAR QF1
   * ============================================
   */

  async confirmarQf1(): Promise<void> {

    await this.confirmarQuartas(
      this.partidaQf1,
      this.placarQf1,
      this.jogadorPrimeiro,
      this.qf1Adversario,
      1
    );

  }


  /*
   * ============================================
   * CONFIRMAR QF2
   * ============================================
   */

  async confirmarQf2(): Promise<void> {

    await this.confirmarQuartas(
      this.partidaQf2,
      this.placarQf2,
      this.jogadorQuarto,
      this.qf2Adversario,
      2
    );

  }


  /*
   * ============================================
   * CONFIRMAR QF3
   * ============================================
   */

  async confirmarQf3(): Promise<void> {

    await this.confirmarQuartas(
      this.partidaQf3,
      this.placarQf3,
      this.jogadorSegundo,
      this.qf3Adversario,
      3
    );

  }


  /*
   * ============================================
   * CONFIRMAR QF4
   * ============================================
   */

  async confirmarQf4(): Promise<void> {

    await this.confirmarQuartas(
      this.partidaQf4,
      this.placarQf4,
      this.jogadorTerceiro,
      this.jogadorSexto,
      4
    );

  }


  /*
   * ============================================
   * CONFIRMAR QUARTAS
   * ============================================
   */

  private async confirmarQuartas(
    partida: any,
    placar: {
      jogador1: number | null;
      jogador2: number | null;
    },
    jogador1: any,
    jogador2: any,
    numeroPartida: number
  ): Promise<void> {

    if (!partida?.id) {

      alert(
        'Partida não encontrada no banco de dados.'
      );

      return;

    }


    if (!jogador1 || !jogador2) {

      alert(
        'Os dois jogadores precisam estar definidos.'
      );

      return;

    }


    const vencedor =
      this.obterVencedor(
        jogador1,
        jogador2,
        placar.jogador1,
        placar.jogador2
      );


    if (!vencedor) {
      return;
    }


    const vencedorId =
      this.obterIdJogador(vencedor);


    try {

      const atualizada =
        await this.supabaseService.atualizarResultadoMataMata(
          partida.id,
          Number(placar.jogador1),
          Number(placar.jogador2),
          'NORMAL',
          vencedorId
        );


      /*
       * Atualiza registro local.
       */

      this.atualizarPartidaLocal(
        atualizada
      );


      /*
       * Avança vencedor.
       */

      this.avancarVencedorQuartas(
        numeroPartida,
        vencedor
      );

    } catch (error) {

      console.error(
        'Erro ao salvar resultado:',
        error
      );

      alert(
        'Não foi possível salvar o resultado.'
      );

    }

  }


  /*
   * ============================================
   * AVANÇA VENCEDOR DAS QUARTAS
   * ============================================
   */

  private avancarVencedorQuartas(
    numeroPartida: number,
    vencedor: any
  ): void {

    if (numeroPartida === 1) {

      this.semifinal1 = {
        ...(this.semifinal1 || {}),
        jogador1: vencedor
      };

    }


    if (numeroPartida === 2) {

      this.semifinal1 = {
        ...(this.semifinal1 || {}),
        jogador2: vencedor
      };

    }


    if (numeroPartida === 3) {

      this.semifinal2 = {
        ...(this.semifinal2 || {}),
        jogador1: vencedor
      };

    }


    if (numeroPartida === 4) {

      this.semifinal2 = {
        ...(this.semifinal2 || {}),
        jogador2: vencedor
      };

    }

  }


  /*
   * ============================================
   * CONFIRMAR SF1
   * ============================================
   */

  async confirmarSf1(): Promise<void> {

    await this.confirmarSemifinal(
      this.partidaSf1,
      this.semifinal1,
      this.placarSf1,
      5,
      1
    );

  }


  /*
   * ============================================
   * CONFIRMAR SF2
   * ============================================
 */

  async confirmarSf2(): Promise<void> {

    await this.confirmarSemifinal(
      this.partidaSf2,
      this.semifinal2,
      this.placarSf2,
      6,
      2
    );

  }


  /*
   * ============================================
   * CONFIRMAR SEMIFINAL
   * ============================================
   */

  private async confirmarSemifinal(
    partida: any,
    semifinal: any,
    placar: {
      jogador1: number | null;
      jogador2: number | null;
    },
    numeroPartida: number,
    numeroFinalista: number
  ): Promise<void> {

    if (!partida?.id) {

      alert(
        'Partida não encontrada no banco de dados.'
      );

      return;

    }


    if (
      !semifinal?.jogador1 ||
      !semifinal?.jogador2
    ) {

      alert(
        'Os dois jogadores precisam estar definidos.'
      );

      return;

    }


    const vencedor =
      this.obterVencedor(
        semifinal.jogador1,
        semifinal.jogador2,
        placar.jogador1,
        placar.jogador2
      );


    if (!vencedor) {
      return;
    }


    const vencedorId =
      this.obterIdJogador(vencedor);


    try {

      const atualizada =
        await this.supabaseService.atualizarResultadoMataMata(
          partida.id,
          Number(placar.jogador1),
          Number(placar.jogador2),
          'NORMAL',
          vencedorId
        );


      this.atualizarPartidaLocal(
        atualizada
      );


      if (numeroFinalista === 1) {

        this.finalJogador1 =
          vencedor;

      } else {

        this.finalJogador2 =
          vencedor;

      }

    } catch (error) {

      console.error(
        'Erro ao salvar semifinal:',
        error
      );

      alert(
        'Não foi possível salvar o resultado.'
      );

    }

  }


  /*
   * ============================================
   * CONFIRMAR FINAL
   * ============================================
   */

  async confirmarFinal(): Promise<void> {

    if (!this.partidaFinal?.id) {

      alert(
        'Partida não encontrada no banco de dados.'
      );

      return;

    }


    if (
      !this.finalJogador1 ||
      !this.finalJogador2
    ) {

      alert(
        'Os dois finalistas precisam estar definidos.'
      );

      return;

    }


    const vencedor =
      this.obterVencedor(
        this.finalJogador1,
        this.finalJogador2,
        this.placarFinal.jogador1,
        this.placarFinal.jogador2
      );


    if (!vencedor) {
      return;
    }


    const vencedorId =
      this.obterIdJogador(vencedor);


    try {

      const atualizada =
        await this.supabaseService.atualizarResultadoMataMata(
          this.partidaFinal.id,
          Number(this.placarFinal.jogador1),
          Number(this.placarFinal.jogador2),
          'NORMAL',
          vencedorId
        );


      this.atualizarPartidaLocal(
        atualizada
      );


      this.campeao = vencedor;

      this.popupCampeaoAberto = true;

    } catch (error) {

      console.error(
        'Erro ao salvar final:',
        error
      );

      alert(
        'Não foi possível salvar o resultado.'
      );

    }

  }


  /*
   * ============================================
   * ATUALIZA PARTIDA LOCAL
   * ============================================
   */

  private atualizarPartidaLocal(
    partidaAtualizada: any
  ): void {

    if (!partidaAtualizada?.id) {
      return;
    }

    this.partidasBanco =
      this.partidasBanco.map(
        partida =>
          partida.id === partidaAtualizada.id
            ? partidaAtualizada
            : partida
      );


    /*
     * Atualiza referências.
     */

    if (
      this.partidaQf1?.id ===
      partidaAtualizada.id
    ) {
      this.partidaQf1 =
        partidaAtualizada;
    }

    if (
      this.partidaQf2?.id ===
      partidaAtualizada.id
    ) {
      this.partidaQf2 =
        partidaAtualizada;
    }

    if (
      this.partidaQf3?.id ===
      partidaAtualizada.id
    ) {
      this.partidaQf3 =
        partidaAtualizada;
    }

    if (
      this.partidaQf4?.id ===
      partidaAtualizada.id
    ) {
      this.partidaQf4 =
        partidaAtualizada;
    }

    if (
      this.partidaSf1?.id ===
      partidaAtualizada.id
    ) {
      this.partidaSf1 =
        partidaAtualizada;
    }

    if (
      this.partidaSf2?.id ===
      partidaAtualizada.id
    ) {
      this.partidaSf2 =
        partidaAtualizada;
    }

    if (
      this.partidaFinal?.id ===
      partidaAtualizada.id
    ) {
      this.partidaFinal =
        partidaAtualizada;
    }

  }


  /*
   * ============================================
   * OBTÉM VENCEDOR
   * ============================================
   */

  private obterVencedor(
    jogador1: any,
    jogador2: any,
    placar1: number | null,
    placar2: number | null
  ): any | null {

    if (!jogador1 || !jogador2) {

      return null;

    }


    if (
      placar1 === null ||
      placar2 === null ||
      placar1 === undefined ||
      placar2 === undefined
    ) {

      return null;

    }


    if (placar1 === placar2) {

      alert(
        'O confronto terminou empatado. Defina o vencedor nos pênaltis.'
      );

      return null;

    }


    return placar1 > placar2
      ? jogador1
      : jogador2;

  }


  /*
   * ============================================
   * UTILITÁRIOS
   * ============================================
   */

  nomeJogador(
    jogador: any
  ): string {

    return (
      jogador?.jogador?.nome ||
      jogador?.nome ||
      'A DEFINIR'
    );

  }


  nomeTime(
    jogador: any
  ): string {

    return (
      jogador?.jogador?.team?.name ||
      jogador?.team?.name ||
      'TIME'
    );

  }


  logoTime(
    jogador: any
  ): string | null {

    return (
      jogador?.jogador?.team?.logo_url ||
      jogador?.team?.logo_url ||
      null
    );

  }


  temJogador(
    jogador: any
  ): boolean {

    return !!jogador;

  }


  /*
   * ============================================
   * ESTADO DAS PARTIDAS
   * ============================================
   */

  partidaDefinida(
    placar1: number | null,
    placar2: number | null
  ): boolean {

    return (
      placar1 !== null &&
      placar2 !== null
    );

  }


  semifinalDisponivel(
    semifinal: any
  ): boolean {

    return !!(
      semifinal?.jogador1 &&
      semifinal?.jogador2
    );

  }


  finalDisponivel(): boolean {

    return !!(
      this.finalJogador1 &&
      this.finalJogador2
    );

  }

  popupCampeaoAberto = false;

    fecharPopupCampeao(): void {
      this.popupCampeaoAberto = false;
    }

}