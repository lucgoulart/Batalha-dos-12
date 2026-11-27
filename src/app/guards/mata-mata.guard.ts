import { Injectable } from '@angular/core';
import {
  CanActivate,
  Router,
  UrlTree
} from '@angular/router';

import { SupabaseService } from '../services/supabase.service';

@Injectable({
  providedIn: 'root'
})
export class MataMataGuard implements CanActivate {

  constructor(
    private supabaseService: SupabaseService,
    private router: Router
  ) {}

  async canActivate(): Promise<boolean | UrlTree> {

    try {
      const partidas = await this.supabaseService.listarPartidas();

      const liberado =
        partidas.length === 132 &&
        partidas.every(
          partida => partida.status === 'FINALIZADA'
        );

      if (liberado) {
        return true;
      }

      return this.router.createUrlTree(['/']);

    } catch (error) {
      console.error(
        'Erro ao verificar liberação do mata-mata:',
        error
      );

      return this.router.createUrlTree(['/']);
    }
  }
}