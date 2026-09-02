export interface Team {

id: string;

name: string;

short_name: string | null;

country: string;

country_code: string | null;

logo_url: string | null;

flag_url: string | null;

}

export interface Jogador {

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
