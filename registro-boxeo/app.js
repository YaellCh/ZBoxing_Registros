// app.js — Lógica de la página pública de registro

(function () {
  var form = document.getElementById("form-registro");
  var mensaje = document.getElementById("mensaje");
  var boton = document.getElementById("btn-enviar");

  function mostrar(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = "mensaje " + tipo;
  }

  function valor(id) {
    return document.getElementById(id).value.trim();
  }

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();

    var registro = {
      escuela: valor("escuela"),
      entrenador: valor("entrenador"),
      nombre: valor("nombre"),
      peso: valor("peso"),
      edad: valor("edad"),
      nivel: valor("nivel"),
      peleas: valor("peleas"),
      notas: ""
    };

    // Validación básica
    if (!registro.escuela || !registro.entrenador || !registro.nombre) {
      mostrar("Faltan datos: escuela, entrenador y nombre son obligatorios.", "error");
      return;
    }
    var peso = Number(registro.peso);
    if (!registro.peso || isNaN(peso) || peso < 10 || peso > 250) {
      mostrar("Escribe un peso válido en kilos (ej. 57).", "error");
      return;
    }
    var edad = Number(registro.edad);
    if (!registro.edad || isNaN(edad) || edad < 3 || edad > 90) {
      mostrar("Escribe una edad válida.", "error");
      return;
    }
    if (!registro.nivel) {
      mostrar("Selecciona tu nivel: Novato, Novato con experiencia o Clasificado.", "error");
      return;
    }
    if (registro.peleas !== "") {
      var peleas = Number(registro.peleas);
      if (isNaN(peleas) || peleas < 0 || peleas > 500) {
        mostrar("El número de peleas debe ser un número válido o dejarse vacío.", "error");
        return;
      }
    }

    boton.disabled = true;
    boton.textContent = "Guardando…";

    StorageAdapter.agregar(registro)
      .then(function () {
        mostrar(
          "✅ ¡Registro guardado, " + registro.nombre + "! " +
          "Ya quedaste registrado(a) por " + registro.escuela + ".",
          "ok"
        );
        form.reset();
      })
      .catch(function (error) {
        console.error(error);
        mostrar(
          "Hubo un problema al guardar tu registro. Inténtalo de nuevo " +
          "o avísale a tu entrenador.",
          "error"
        );
      })
      .then(function () {
        boton.disabled = false;
        boton.textContent = "Registrarme";
      });
  });
})();
