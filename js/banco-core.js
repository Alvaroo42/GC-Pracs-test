// Núcleo del banco: se carga antes que los ficheros de cada bloque
(function () {
  // Opciones que no se barajan: «Todas / Ninguna de las anteriores»
  var FIJA = /^(todas|todos|ninguna|ninguno|ambas)\b|anteriores|de los demás|de las otras/i;
  window.B = {
    preguntas: [],
    chuleta: [],
    add: function (tema, filas) {
      var self = this;
      filas.forEach(function (r, i) {
        var o = r[2];
        self.preguntas.push({
          id: tema + "-" + String(i + 1).padStart(3, "0"),
          t: tema,
          src: r[0].split(","),
          q: r[1],
          o: o,
          a: r[3],
          e: r[4] || "",
          d: r[5] || 2,
          fix: o.length === 2 || o.some(function (x) { return FIJA.test(x); })
        });
      });
    },
    resumen: function (tema, filas) { this.chuleta.push({ t: tema, f: filas }); }
  };
})();
