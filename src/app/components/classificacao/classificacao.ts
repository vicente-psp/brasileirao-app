import { AsyncPipe, DecimalPipe, UpperCasePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';

import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import { ChartConfiguration, ChartType } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import { ClassificacaoService, IPartida, ITabela, ZonaEnum } from '../../services/classificacao/classificacao.service';
import { EMPTY, map, Observable, tap } from 'rxjs';

/* export function numbers(config) {
  var cfg = config || {};
  var min = valueOrDefault(cfg.min, 0);
  var max = valueOrDefault(cfg.max, 100);
  var from = valueOrDefault(cfg.from, []);
  var count = valueOrDefault(cfg.count, 8);
  var decimals = valueOrDefault(cfg.decimals, 8);
  var continuity = valueOrDefault(cfg.continuity, 1);
  var dfactor = Math.pow(10, decimals) || 0;
  var data = [];
  var i, value;

  for (i = 0; i < count; ++i) {
    value = (from[i] || 0) + this.rand(min, max);
    if (this.rand() <= continuity) {
      data.push(Math.round(dfactor * value) / dfactor);
    } else {
      data.push(null);
    }
  }

  return data;
} */

@Component({
  imports: [DecimalPipe, UpperCasePipe, BaseChartDirective, AsyncPipe, MatProgressSpinnerModule],
  selector: 'app-classificacao',
  styleUrl: './classificacao.scss',
  templateUrl: './classificacao.html',
})
export class Classificacao implements OnInit {
  private classificacaoService = inject(ClassificacaoService);

  // lista: ITabela[] = [];
  lista$: Observable<ITabela[]> = EMPTY;
  zona = ZonaEnum;
  isLoading = true;
  // barChartData: any;

  /* lineChartData: ChartConfiguration['data'] = {
    datasets: [
      {
        label: 'Vasco da Gama',
        data: [15, 13, 18, 17, 14, 12, 9, 7, 6, 6, 3, 2, 1],
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        pointStyle: 'circle',
        pointRadius: 10,
        pointHoverRadius: 15
      }
    ],
    labels: ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª', '7ª', '8ª', '9ª', '10ª', '11ª', '12ª', '13ª'],
  }; */
  /* config = {
    type: 'line',
    data: this.data,
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: (ctx: any) => 'Point Style: ' + ctx.chart.data.datasets[0].pointStyle,
        }
      }
    }
  }; */

  lineChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      title: {
        display: false,
        text: 'test'
      },
      tooltip: {
        callbacks: {
          // label: () => 'text label',
          afterLabel: () => 'outra label',
          // title: () => 'outro título'
        },
      }
    },
    scales: {
      y: {
        min: 10,
        max: 50,
      }
    }
  };
  lineChartType: ChartType = 'line';

  ngOnInit(): void {
    /* this.classificacaoService.listarClassificacao().subscribe({
      next: resp => {
        console.log('resp =>', resp);
      }
    }); */

    this.lista$ = this.classificacaoService.listarClassificacao().pipe(
      tap(response => {
        response.forEach(obj => {
          const labels = obj.ultimasPartidas.map(item => `${item.rodada}ª`);
          const data = obj.ultimasPartidas.map(item => Math.round(item.posicao));
          obj.lineChartData = {
            datasets: [
              {
                label: obj.time.nome,
                data, // as posições na tabela
                borderColor: obj.time.borderColor ?? 'rgb(3, 222, 7)',
                backgroundColor: obj.time.backgroundColor ?? 'rgb(236, 229, 27)',
                pointStyle: 'circle',
                pointRadius: 10,
                pointHoverRadius: 15
              }
            ],
            labels
          };
          obj.lineChartOptions = {
            responsive: true,
            plugins: {
              title: {
                display: false,
                text: 'test'
              },
              tooltip: {
                callbacks: {
                  afterLabel: (tooltipItems): string => {
                    if (obj.ultimasPartidas[tooltipItems.dataIndex]) {
                      return obj.ultimasPartidas[tooltipItems.dataIndex].confronto;
                    }
                    return ''
                  },
                },
              }
            },
            scales: {
              y: {
                min: 1,
                max: 20, // isso aqui resolveu o problema dos números decimais
              }
            }
          }
          this.isLoading = false;
        })
      })
    );
    /* this.classificacaoService.listarClassificacao().subscribe(resp => {
      // console.log('resp =>', resp);
      this.lista = resp;
      // this.changeDetectorRef.detectChanges();
    }); */
  }

  toggleAcao(item: ITabela): void {
    item.isOpen = !item.isOpen;
  }
}

/*
TODO:
  tabela:
    colocar (bordas) entre as linhas - ok
    estilizar pontos | coluna pontos - ok
    estilizar saldo de gols | coluna pontos - ok
    incluir ícone | coluna acao - ok
    incluir rowspan + gráfico de evolução - *ok
      - estilizar o gráfico e entender melhor como ele funciona (remover informações depois da última coluna) - ok
      - repensar na modelagem dos dados para o gráfico, pois precisa do histórico de
        cada partida para saber em que posição o time terminou (naquela data ou rodada) - ok
      - colocar cor do time na tabela time (db.json) - ok
      - receber dinamicamente os dados do time - ok
      - tirar números decimais da tabela - ok
      - incluir data do jogo
      - colocar um loading - ok
    estilizar barra vertical | coluna destaque
    colocar barra e estilizar abaixo do percentual | coluna aproveitamento

    *ponto de discussão estilizar toda a linha (os dados como nome do time, saldo de gols, etc) da cor representando o time na tabela, ex: vermelho no Z4
*/
