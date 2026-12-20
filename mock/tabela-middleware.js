const jsonServer = require('json-server');
const router = jsonServer.router('./mock/db.json');

module.exports = (req, res, next) => {
  if (req.path === '/tabela') {
    const tabela = router.db.getState().tabela;
    const isMandanteGanhou = (partida) => {
      return partida.golsMandante > partida.golsVisitante;
    }
    const isMandantePerdeu = (partida) => {
      return partida.golsMandante < partida.golsVisitante;
    }
    if (!!tabela) {
      const novaTabela = tabela.map(obj => {
        const times = router.db.getState().times;
        if (!!times) {
          const time = times.find(item => item.id === obj.timeId);
          if (!!time) {
            obj.time = time;
          }
        }

        // verificar como fazer para o gráfico exibir a posição do time rodada por rodada / data
        const partidas = router.db.getState().partidas;
        if (!!partidas) {
          obj.ultimasPartidas = [];

          const partidasTime = partidas
            // .sort((a, b) => a.rodada - b.rodada)
            .filter((item) => {
              // if (i >= 5) return false;
              return item.status === 'REALIZADA' && (item.mandanteId === obj.timeId || item.visitanteId === obj.timeId);
            });
          console.log('partidasTime =>', partidasTime);
          if (partidasTime.length > 0) {
            const ultimasPartidas = partidasTime.map(item => {
              let partida = {
                // confronto: `${obj.time.nome} ${item.golsMandante} x ${item.golsVisitante} ${timeVisitante.nome}`,
                // status: ''
              }
              if (item.mandanteId === obj.timeId) { // mandante
                const timeVisitante = times.find(time => time.id === item.visitanteId);
                partida.confronto = `${obj.time.nome} ${item.golsMandante} x ${item.golsVisitante} ${timeVisitante.nome}`;
                partida.posicao = item.posicaoMandante;
                if (isMandanteGanhou(item)) {
                  partida.status = 'V';
                  // return 'V';
                } else if (isMandantePerdeu(item)) {
                  partida.status = 'D';
                  // return 'D';
                } else {
                  partida.status = 'E';
                  // return 'E';
                }
              } else { // visitante
                const timeMandante = times.find(time => time.id === item.mandanteId);
                partida.confronto = `${timeMandante.nome} ${item.golsMandante} x ${item.golsVisitante} ${obj.time.nome}`;
                partida.posicao = item.posicaoVisitante;
                if (isMandantePerdeu(item)) {
                  partida.status = 'V';
                  // return 'V';
                } else if (isMandanteGanhou(item)) {
                  partida.status = 'D';
                  // return 'D';
                } else {
                  partida.status = 'E';
                  // return 'E';
                }
              }
              // console.log('partida =>', partida);
              partida.rodada = item.rodada;
              return partida;
            });
            // console.log('ultimasPartidas =>', ultimasPartidas);
            /* if (obj.time.sigla === 'VAS') {
              console.log(`partidasTime-ultimasPartidas-${obj.time.nome} =>`, partidasTime);
            } */
            if (!!ultimasPartidas && ultimasPartidas.length > 0) {
              ultimasPartidas.forEach((element, i) => {
                if (i < 5) {
                  obj.ultimasPartidas.push(element);
                }
              });
            }
          }
        }

        const pontosDisputados = obj.jogos * 3;
        const aproveitamento = obj.pontos / pontosDisputados;
        obj.aproveitamento = roundToPrecision(aproveitamento * 100, 3);

        return obj;
      });

      res.status(200).send(novaTabela);
    } else {
      res.status(404).send();
    }
  } else {
    next();
  }
}

function roundToPrecision(num, precision) {
   const factor = Math.pow(10, precision);
   return Math.round(num * factor) / factor;
}
// console.log(roundToPrecision(1.005, 2)); // Saída: 1.01
// console.log(roundToPrecision(6.688689, 1)); // Saída: 6.7
