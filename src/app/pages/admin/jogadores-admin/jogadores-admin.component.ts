import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../../../services/supabase.service';
import { CampeonatoService } from 'src/app/services/campeonato.service';


/* =========================================================
   TIME
========================================================= */

interface Time {

  id: string;

  name: string;

  short_name?: string | null;

  country: string;

  country_code?: string | null;

  logo_url?: string | null;

  flag_url?: string | null;

}


/* =========================================================
   JOGADOR
========================================================= */

interface Team {
  id: string;
  name: string;
  short_name: string | null;
  country: string;
  country_code: string | null;
  logo_url: string | null;
  flag_url: string | null;
}

interface JogadorAdmin {
  id: string;
  numero: number;
  nome: string;
  whatsapp: string;
  userFifa: string;
  time: string;
  teamId: string | null;
  team: Team | null;
  pagamentoConfirmado: boolean;
  ativo: boolean;
}


@Component({

  selector: 'app-jogadores-admin',

  templateUrl: './jogadores-admin.component.html',

  styleUrls: ['./jogadores-admin.component.scss']

})


export class JogadoresAdminComponent implements OnInit {

  


  /* =========================================================
     LISTAS
  ========================================================= */

  jogadores: JogadorAdmin[] = [];

  times: Team[] = [];


  /* =========================================================
     FORMULÁRIO
  ========================================================= */

  mostrarFormulario = false;

  jogadorEditando: JogadorAdmin | null = null;

  novoJogador: JogadorAdmin =
    this.criarJogadorVazio();


  /* =========================================================
     ESTADO
  ========================================================= */

  carregando = true;

  erro = '';


  /* =========================================================
     CONSTRUTOR
  ========================================================= */

  constructor(

    private supabaseService: SupabaseService,
    private campeonatoService: CampeonatoService

  ) {}


  /* =========================================================
     INIT
  ========================================================= */

  async ngOnInit(): Promise<void> {

    await Promise.all([

      this.carregarJogadores(),

      this.carregarTimes()

    ]);

  }


  /* =========================================================
     CARREGAR TIMES
  ========================================================= */

 private async carregarTimes(): Promise<void> {

  try {

    const dados =
      await this.supabaseService.listarTimes();

    this.times = dados || [];

  } catch (error) {

    console.error(
      'Erro ao carregar times:',
      error
    );

    this.erro =
      'Não foi possível carregar os times.';

  }

}


  /* =========================================================
     CARREGAR JOGADORES
  ========================================================= */

  private async carregarJogadores(): Promise<void> {

  this.carregando = true;
  this.erro = '';

  try {

    const dados = await this.supabaseService.listarJogadores();

   this.jogadores = (dados || []).map((jogador: any) => ({

  id: jogador.id,

  numero: jogador.numero,

  nome: jogador.nome,

  whatsapp: jogador.whatsapp || '',

  userFifa: jogador.user_fifa || '',

  time: jogador.time || '',

  teamId: jogador.team_id || null,

  team: jogador.teams || null,

  pagamentoConfirmado:
    jogador.pagamento ?? false,

  ativo:
    jogador.ativo ?? true

}));

  } catch (error) {

    console.error(
      'Erro ao carregar jogadores:',
      error
    );

    this.erro =
      'Não foi possível carregar os jogadores.';

  } finally {

    this.carregando = false;

  }

}


  /* =========================================================
     JOGADOR VAZIO
  ========================================================= */

 private criarJogadorVazio(): JogadorAdmin {

  return {

    id: '',

    numero: 1,

    nome: '',

    whatsapp: '',

    userFifa: '',

    time: '',

    teamId: null,

    team: null,

    pagamentoConfirmado: false,

    ativo: true

  };

}


  /* =========================================================
     PRÓXIMO NÚMERO
  ========================================================= */

  private proximoNumero(): number {

    if (this.jogadores.length === 0) {

      return 1;

    }


    return Math.max(

      ...this.jogadores.map(
        jogador => jogador.numero
      )

    ) + 1;

  }


  /* =========================================================
     ABRIR CADASTRO
  ========================================================= */

  abrirCadastro(): void {

    this.jogadorEditando = null;


    this.novoJogador = {

      ...this.criarJogadorVazio(),

      numero:
        this.proximoNumero()

    };


    this.mostrarFormulario = true;

  }


  /* =========================================================
     EDITAR JOGADOR
  ========================================================= */

  editarJogador(
    jogador: JogadorAdmin
  ): void {

    this.jogadorEditando = jogador;


    this.novoJogador = {

      ...jogador

    };


    this.mostrarFormulario = true;

  }


  /* =========================================================
     CANCELAR
  ========================================================= */

  cancelar(): void {

    this.mostrarFormulario = false;

    this.jogadorEditando = null;

  }


  /* =========================================================
     SALVAR JOGADOR
  ========================================================= */

  async salvarJogador(): Promise<void> {


    /* =======================================================
       VALIDAÇÕES
    ======================================================= */

    if (!this.novoJogador.nome.trim()) {

      alert(
        'Informe o nome do jogador.'
      );

      return;

    }


    if (!this.novoJogador.whatsapp.trim()) {

      alert(
        'Informe o WhatsApp do jogador.'
      );

      return;

    }


    if (!this.novoJogador.userFifa.trim()) {

      alert(
        'Informe o User FIFA.'
      );

      return;

    }


    if (!this.novoJogador.teamId) {

      alert(
        'Selecione o time do jogador.'
      );

      return;

    }


    try {


      /* =====================================================
         ENCONTRA O TIME SELECIONADO
      ===================================================== */

      const timeSelecionado =
        this.times.find(
          time =>
            time.id ===
            this.novoJogador.teamId
        );


      /* =====================================================
         EDITAR JOGADOR
      ===================================================== */

      if (this.jogadorEditando) {


        const jogadorAtualizado =

          await this.supabaseService.atualizarJogador(

            this.jogadorEditando.id,

            {

              numero:
                this.jogadorEditando.numero,

              nome:
                this.novoJogador.nome.trim(),

              whatsapp:
                this.novoJogador.whatsapp.trim(),

              user_fifa:
                this.novoJogador.userFifa.trim(),

              /*
                Mantemos o campo antigo preenchido
                com o nome do time por enquanto.
              */
              time:
                timeSelecionado?.name || '',

              /*
                NOVO VÍNCULO.
              */
              team_id:
                this.novoJogador.teamId,

              pagamento:
                this.novoJogador.pagamentoConfirmado,

              ativo:
                this.novoJogador.ativo

            }

          );


        /* ===================================================
           ATUALIZA LISTA LOCAL
        =================================================== */

        const index =
          this.jogadores.findIndex(

            jogador =>
              jogador.id ===
              this.jogadorEditando?.id

          );


        if (index !== -1) {

          this.jogadores[index] = {

            id:
              jogadorAtualizado.id,

            numero:
              jogadorAtualizado.numero,

            nome:
              jogadorAtualizado.nome,

            whatsapp:
              jogadorAtualizado.whatsapp || '',

            userFifa:
              jogadorAtualizado.user_fifa || '',

            time:
              jogadorAtualizado.time || '',

            teamId:
            jogadorAtualizado.team_id || null,

            team:
            timeSelecionado || null,

            pagamentoConfirmado:
              jogadorAtualizado.pagamento ?? false,

            ativo:
              jogadorAtualizado.ativo ?? true

          };

        }


        this.cancelar();


        alert(
          'Jogador atualizado com sucesso!'
        );


        return;

      }


      /* =====================================================
         NOVO JOGADOR
      ===================================================== */

      if (this.jogadores.length >= 12) {

        alert(
          'O campeonato já possui 12 jogadores.'
        );

        return;

      }


      const jogadorCriado =

        await this.supabaseService.criarJogador({

          numero:
            this.proximoNumero(),

          nome:
            this.novoJogador.nome.trim(),

          whatsapp:
            this.novoJogador.whatsapp.trim(),

          user_fifa:
            this.novoJogador.userFifa.trim(),

          /*
            Mantemos o campo antigo.
          */
          time:
            timeSelecionado?.name || '',

          /*
            Novo vínculo.
          */
          team_id:
            this.novoJogador.teamId,

          pagamento:
            this.novoJogador.pagamentoConfirmado,

          ativo:
            this.novoJogador.ativo

        });


      /* =====================================================
         JOGADOR LOCAL
      ===================================================== */

      const jogador: JogadorAdmin = {

        id:
          jogadorCriado.id,

        numero:
          jogadorCriado.numero,

        nome:
          jogadorCriado.nome,

        whatsapp:
          jogadorCriado.whatsapp || '',

        userFifa:
          jogadorCriado.user_fifa || '',

        time:
          jogadorCriado.time || '',

        teamId:
  jogadorCriado.team_id || null,

team:
  timeSelecionado || null,

        pagamentoConfirmado:
          jogadorCriado.pagamento ?? false,

        ativo:
          jogadorCriado.ativo ?? true

      };


     this.jogadores.push(
      jogador
    );

    this.cancelar();

    alert(
      'Jogador cadastrado com sucesso!'
    );

    // Verifica se este foi o 12º jogador
    if (this.jogadores.length === 12) {

      await this.verificarInicioCompeticao();

    }


    } catch (error) {

      console.error(
        'Erro ao salvar jogador:',
        error
      );


      alert(
        'Não foi possível salvar o jogador.'
      );

    }

  }


  /* =========================================================
     ALTERAR PAGAMENTO
  ========================================================= */

  alternarPagamento(
    jogador: JogadorAdmin
  ): void {

    jogador.pagamentoConfirmado =
      !jogador.pagamentoConfirmado;

  }


  /* =========================================================
     ALTERAR ATIVO
  ========================================================= */

  alternarAtivo(
    jogador: JogadorAdmin
  ): void {

    jogador.ativo =
      !jogador.ativo;

  }


  /* =========================================================
     REMOVER JOGADOR
  ========================================================= */

  async removerJogador(
    jogador: JogadorAdmin
  ): Promise<void> {


    const confirmar = confirm(

      `Deseja realmente remover o jogador "${jogador.nome}"?`

    );


    if (!confirmar) {

      return;

    }


    try {

      await this.supabaseService.removerJogador(
        jogador.id
      );


      this.jogadores =
        this.jogadores.filter(

          item =>
            item.id !==
            jogador.id

        );


      alert(
        'Jogador removido com sucesso!'
      );


    } catch (error) {

      console.error(
        'Erro ao remover jogador:',
        error
      );


      alert(
        'Não foi possível remover o jogador.'
      );

    }

  }


  
  /* =========================================================
   INICIAR COMPETIÇÃO
========================================================= */

private async verificarInicioCompeticao(): Promise<void> {

  try {

    const jogadoresBanco =
      await this.supabaseService.listarJogadores();

    const jogadoresAtivos =
      (jogadoresBanco || []).filter(
        (jogador: any) =>
          jogador.ativo !== false
      );

    // Só inicia com exatamente 12 jogadores
    if (jogadoresAtivos.length !== 12) {

      return;

    }

    // Verifica se a competição já foi criada
    const partidasBanco =
      await this.supabaseService.listarPartidas();

    // Evita duplicar as 66 partidas
    if (partidasBanco && partidasBanco.length > 0) {

      console.log(
        'A competição já possui partidas.'
      );

      return;

    }

   const jogadoresCompeticao =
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


    // Gera o calendário
    const partidasGeradas =
      this.campeonatoService.gerarPartidasPontosCorridos(
        jogadoresCompeticao
      );


    // Segurança adicional
    if (partidasGeradas.length !== 66) {

      throw new Error(
        `Calendário inválido. Esperado: 66 partidas. Gerado: ${partidasGeradas.length}.`
      );

    }


    // Salva as partidas no Supabase
    await this.supabaseService.criarPartidas(
      partidasGeradas
    );


    alert(
      '🏆 COMPETIÇÃO INICIADA!\n\n' +
      'Os 12 jogadores foram cadastrados.\n\n' +
      'O calendário foi criado com sucesso:\n' +
      '• 11 rodadas\n' +
      '• 6 partidas por rodada\n' +
      '• 66 partidas no total'
    );


    console.log(
      'Competição criada com sucesso:',
      partidasGeradas
    );


  } catch (error) {

    console.error(
      'Erro ao iniciar competição:',
      error
    );

    alert(
      'Os 12 jogadores foram cadastrados, mas houve um erro ao gerar a competição.'
    );

  }

}}