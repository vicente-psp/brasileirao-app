import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { ChartConfiguration } from 'chart.js';
import { Observable } from 'rxjs';

export enum ZonaEnum {
  LIBERTADORES = 'libertadores',
  PRE_LIBERTADORES = 'pre-libertadores',
  SUL_AMERICANA = 'sul-americana',
  REBAIXAMENTO = 'rebaixamento',
}
/*
{
  "id": "1",
  "posicao": 1,
  "timeId": "1",
  "pontos": 76,
  "jogos": 34,
  "vitorias": 23,
  "empates": 7,
  "derrotas": 4,
  "golsPro": 71,
  "golsContra": 29,
  "saldoGols": 42
}
*/
export interface ITabela {
  id: string;
  posicao: number;
  timeId: string;
  pontos: number;
  jogos: number;
  vitorias: number;
  empates: number;
  derrotas: number;
  golsPro: number;
  golsContra: number;
  saldoGols: number;
  ultimasPartidas: IPartida[];
  aproveitamento: number;
  time: ITime;
  zona: ZonaEnum;
  isOpen: boolean;
  lineChartData: ChartConfiguration['data'];
  lineChartOptions: ChartConfiguration['options'];
}

/*
"confronto": "Flamengo 3 x 1 Grêmio",
"posicao": 1,
"status": "V",
"rodada": 34
*/
export interface IPartida {
  status: string;
  confronto: string;
  posicao: number;
  rodada: number;
}

/*
{
  "id": "1",
  "nome": "Vasco da Gama",
  "sigla": "VAS",
  "estado": "Rio de Janeiro",
  "escudo": "../public/vasco-da-gama.png"
}
*/
export interface ITime {
  id: string;
  nome: string;
  sigla: string;
  estado: string;
  escudo: string;
  borderColor: string;
  backgroundColor: string;
}

@Service()
export class ClassificacaoService {
  private urlBase = 'http://localhost:3000';

  private httpClient = inject(HttpClient);

  listarClassificacao(): Observable<ITabela[]> {
    return this.httpClient.get<ITabela[]>(`${this.urlBase}/tabela`);
  }
}
