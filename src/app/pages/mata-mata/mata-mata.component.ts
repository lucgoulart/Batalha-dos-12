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

  jogadores = {
  primeiro: {
    nome: 'Lucas',
    time: 'Real Madrid',
    escudo: 'URL_DA_IMAGEM_NO_SUPABASE'
  },
  oitavo: {
    nome: 'Marchi',
    time: 'Barcelona',
    escudo: 'URL_DA_IMAGEM_NO_SUPABASE'
  }
};

  ngOnChanges(changes: SimpleChanges): void {

}
}