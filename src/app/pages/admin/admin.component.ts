import { Component } from '@angular/core';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent {

  codigo = '';
  autenticando = false;
  erro = '';
  autenticado = false;

  constructor(private supabaseService: SupabaseService) {}

  async entrar() {
    if (!this.codigo.trim()) {
      this.erro = 'Digite o código de acesso.';
      return;
    }

    this.autenticando = true;
    this.erro = '';

    try {
      await this.supabaseService.loginAdmin(this.codigo);

      this.autenticado = true;
      this.codigo = '';

    } catch (error: any) {
      this.erro = error.message || 'Código inválido.';
    } finally {
      this.autenticando = false;
    }
  }
}