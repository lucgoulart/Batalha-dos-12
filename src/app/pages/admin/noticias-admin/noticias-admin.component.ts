import { Component, OnInit } from '@angular/core';

import { Noticia } from '../../../models/noticia';
import { SupabaseService } from '../../../services/supabase.service';

@Component({
  selector: 'app-noticias-admin',
  templateUrl: './noticias-admin.component.html',
  styleUrls: ['./noticias-admin.component.scss']
})
export class NoticiasAdminComponent implements OnInit {

  noticias: Noticia[] = [];

  noticiaSelecionada: Noticia | null = null;

  modoFormulario: 'CRIAR' | 'EDITAR' = 'CRIAR';

  formularioAberto: boolean = false;

  titulo: string = '';

  resumo: string = '';

  conteudo: string = '';

  imagemUrl: string = '';

  // Arquivo selecionado para upload
  imagemArquivo: File | null = null;

  // Indica que a imagem está sendo enviada
  uploadandoImagem: boolean = false;

  publicada: boolean = false;


  constructor(
    private supabaseService: SupabaseService
  ) {}


  // =========================================
  // INICIALIZAÇÃO
  // =========================================

  async ngOnInit(): Promise<void> {

    await this.carregarNoticias();

  }


  // =========================================
  // CARREGAR NOTÍCIAS
  // =========================================

  async carregarNoticias(): Promise<void> {

    try {

      this.noticias =
        await this.supabaseService.listarNoticiasAdmin();

    } catch (error) {

      console.error(
        'Erro ao carregar notícias:',
        error
      );

      alert(
        'Não foi possível carregar as notícias.'
      );

    }

  }


  // =========================================
  // NOVA NOTÍCIA
  // =========================================

  novaNoticia(): void {

    this.modoFormulario = 'CRIAR';

    this.noticiaSelecionada = null;

    this.limparFormulario();

    this.formularioAberto = true;

  }


  // =========================================
  // EDITAR NOTÍCIA
  // =========================================

  editarNoticia(noticia: Noticia): void {

    this.modoFormulario = 'EDITAR';

    this.noticiaSelecionada = noticia;

    this.titulo =
      noticia.titulo;

    this.resumo =
      noticia.resumo;

    this.conteudo =
      noticia.conteudo;

    this.imagemUrl =
      noticia.imagemUrl || '';

    // Ao editar, começa sem novo arquivo selecionado
    this.imagemArquivo = null;

    this.publicada =
      noticia.publicada;

    this.formularioAberto = true;

  }


  // =========================================
  // SELECIONAR IMAGEM
  // =========================================

  selecionarImagem(event: Event): void {

    const input =
      event.target as HTMLInputElement;

    if (
      !input.files ||
      input.files.length === 0
    ) {

      return;

    }

    const arquivo =
      input.files[0];


    // Verifica se realmente é uma imagem

    if (
      !arquivo.type.startsWith('image/')
    ) {

      alert(
        'Selecione um arquivo de imagem válido.'
      );

      input.value = '';

      return;

    }


    // Guarda o arquivo para o upload

    this.imagemArquivo =
      arquivo;


    // Mostra preview imediatamente

    this.imagemUrl =
      URL.createObjectURL(arquivo);

  }


  // =========================================
  // FECHAR FORMULÁRIO
  // =========================================

  fecharFormulario(): void {

    this.formularioAberto = false;

    this.noticiaSelecionada = null;

    this.limparFormulario();

  }


  // =========================================
  // LIMPAR FORMULÁRIO
  // =========================================

  limparFormulario(): void {

    this.titulo = '';

    this.resumo = '';

    this.conteudo = '';

    this.imagemUrl = '';

    this.imagemArquivo = null;

    this.uploadandoImagem = false;

    this.publicada = false;

  }


  // =========================================
  // SALVAR NOTÍCIA
  // =========================================

  async salvarNoticia(): Promise<void> {

    // -----------------------------------------
    // VALIDAÇÕES
    // -----------------------------------------

    if (!this.titulo.trim()) {

      alert(
        'Informe o título da notícia.'
      );

      return;

    }


    if (!this.resumo.trim()) {

      alert(
        'Informe o resumo da notícia.'
      );

      return;

    }


    if (!this.conteudo.trim()) {

      alert(
        'Informe o conteúdo da notícia.'
      );

      return;

    }


    try {

      // =======================================
      // UPLOAD DA IMAGEM
      // =======================================

      /*
       * Se o administrador selecionou uma nova
       * imagem, envia primeiro para o Supabase
       * Storage.
       *
       * Depois substituímos imagemUrl pela URL
       * pública retornada pelo Storage.
       */

      if (this.imagemArquivo) {

        this.uploadandoImagem = true;

        try {

          this.imagemUrl =
            await this.supabaseService
              .uploadImagemNoticia(
                this.imagemArquivo
              );

        } catch (error) {

          console.error(
            'Erro ao enviar imagem:',
            error
          );

          alert(
            'Não foi possível enviar a imagem.'
          );

          return;

        } finally {

          this.uploadandoImagem = false;

        }

      }


      // =======================================
      // EDITAR
      // =======================================

      if (
        this.modoFormulario === 'EDITAR' &&
        this.noticiaSelecionada
      ) {

        await this.supabaseService.atualizarNoticia(

          this.noticiaSelecionada.id,

          {
            titulo:
              this.titulo.trim(),

            resumo:
              this.resumo.trim(),

            conteudo:
              this.conteudo.trim(),

            imagem_url:
              this.imagemUrl.trim() || null,

            categoria:
              this.noticiaSelecionada.categoria || null,

            tag:
              this.noticiaSelecionada.tag || null,

            destaque:
              this.noticiaSelecionada.destaque ?? false,

            publicada:
              this.publicada
          }

        );


        alert(
          'Notícia atualizada com sucesso!'
        );

      }


      // =======================================
      // CRIAR
      // =======================================

      else {

        /*
         * Descobre o próximo número.
         */

        const maiorNumero =
          this.noticias.reduce(
            (
              maior,
              noticia
            ) =>
              Math.max(
                maior,
                noticia.numero || 0
              ),
            0
          );


        await this.supabaseService.criarNoticia({

          numero:
            maiorNumero + 1,

          titulo:
            this.titulo.trim(),

          resumo:
            this.resumo.trim(),

          conteudo:
            this.conteudo.trim(),

          imagem_url:
            this.imagemUrl.trim() || null,

          categoria:
            'CAMPEONATO',

          tag:
            'F12 NEWS',

          destaque:
            false,

          publicada:
            this.publicada

        });


        alert(
          'Notícia criada com sucesso!'
        );

      }


      // =======================================
      // ATUALIZA LISTA
      // =======================================

      await this.carregarNoticias();


      // =======================================
      // FECHA FORMULÁRIO
      // =======================================

      this.fecharFormulario();

    } catch (error: any) {

      console.error(
        'Erro ao salvar notícia:',
        error
      );


      alert(
        error?.message ||
        'Não foi possível salvar a notícia.'
      );

    }

  }


  // =========================================
  // EXCLUIR NOTÍCIA
  // =========================================

  async excluirNoticia(
    noticia: Noticia
  ): Promise<void> {

    const confirmar =
      confirm(
        `Deseja realmente excluir a notícia "${noticia.titulo}"?`
      );


    if (!confirmar) {

      return;

    }


    try {

      await this.supabaseService
        .excluirNoticia(
          noticia.id
        );


      alert(
        'Notícia excluída com sucesso!'
      );


      // Atualiza a lista

      await this.carregarNoticias();


      // Se estava editando essa notícia,
      // fecha o formulário.

      if (
        this.noticiaSelecionada?.id ===
        noticia.id
      ) {

        this.fecharFormulario();

      }

    } catch (error: any) {

      console.error(
        'Erro ao excluir notícia:',
        error
      );


      alert(
        error?.message ||
        'Não foi possível excluir a notícia.'
      );

    }

  }


  // =========================================
  // PUBLICAR / DESPUBLICAR
  // =========================================

  async alternarPublicacao(
    noticia: Noticia
  ): Promise<void> {

    try {

      const novaPublicacao =
        !noticia.publicada;


      await this.supabaseService
        .alternarPublicacaoNoticia(

          noticia.id,

          novaPublicacao

        );


      if (novaPublicacao) {

        alert(
          'Notícia publicada com sucesso!'
        );

      } else {

        alert(
          'Notícia retirada da publicação.'
        );

      }


      // Recarrega do banco

      await this.carregarNoticias();

    } catch (error: any) {

      console.error(
        'Erro ao alterar publicação:',
        error
      );


      alert(
        error?.message ||
        'Não foi possível alterar a publicação.'
      );

    }

  }


  // =========================================
  // QUANTIDADE PUBLICADAS
  // =========================================

  get quantidadePublicadas(): number {

    return this.noticias.filter(
      noticia =>
        noticia.publicada
    ).length;

  }


  // =========================================
  // QUANTIDADE RASCUNHOS
  // =========================================

  get quantidadeRascunhos(): number {

    return this.noticias.filter(
      noticia =>
        !noticia.publicada
    ).length;

  }

}