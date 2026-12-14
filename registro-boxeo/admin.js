// admin.js — Modo administrador

(function () {
  var CLAVE_SESION = "registroBoxeo.admin";
  var registros = [];

  var seccionAcceso = document.getElementById("seccion-acceso");
  var panel = document.getElementById("panel");
  var mensajeAcceso = document.getElementById("mensaje-acceso");
  var mensajePanel = document.getElementById("mensaje-panel");
  var mensajeFormulario = document.getElementById("mensaje-formulario");
  var tbody = document.getElementById("tabla-registros");
  var resumen = document.getElementById("resumen");
  var buscar = document.getElementById("buscar");
  var filtroEscuela = document.getElementById("filtro-escuela");
  var filtroNivel = document.getElementById("filtro-nivel");
  var seccionFormulario = document.getElementById("seccion-formulario");

  function mostrar(el, texto, tipo) {
    el.textContent = texto;
    el.className = "mensaje " + tipo;
  }

  function escapar(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------- Acceso ----------
  function entrar() {
    seccionAcceso.classList.add("oculto");
    panel.classList.remove("oculto");
    cargar();
  }

  document.getElementById("form-acceso").addEventListener("submit", function (e) {
    e.preventDefault();
    var password = document.getElementById("password").value;
    var esperada = (window.APP_CONFIG || {}).adminPassword || "admin123";
    if (password === esperada) {
      sessionStorage.setItem(CLAVE_SESION, "1");
      entrar();
    } else {
      mostrar(mensajeAcceso, "Contraseña incorrecta.", "error");
    }
  });

  document.getElementById("btn-salir").addEventListener("click", function () {
    sessionStorage.removeItem(CLAVE_SESION);
    panel.classList.add("oculto");
    seccionAcceso.classList.remove("oculto");
  });

  if (sessionStorage.getItem(CLAVE_SESION) === "1") entrar();

  // ---------- Carga y tabla ----------
  function cargar() {
    return StorageAdapter.init().then(function (info) {
      return StorageAdapter.listar().then(function (lista) {
        registros = lista.sort(function (a, b) {
          return (a.escuela + a.nombre).localeCompare(b.escuela + b.nombre, "es");
        });
        llenarFiltroEscuelas();
        pintar(info.modo);
      });
    }).catch(function (error) {
      console.error(error);
      mostrar(mensajePanel, "No se pudieron cargar los registros: " + error.message, "error");
    });
  }

  function llenarFiltroEscuelas() {
    var actual = filtroEscuela.value;
    var escuelas = [];
    registros.forEach(function (r) {
      if (r.escuela && escuelas.indexOf(r.escuela) === -1) escuelas.push(r.escuela);
    });
    escuelas.sort(function (a, b) { return a.localeCompare(b, "es"); });
    filtroEscuela.innerHTML = '<option value="">Todas</option>' +
      escuelas.map(function (e) {
        return '<option value="' + escapar(e) + '">' + escapar(e) + "</option>";
      }).join("");
    filtroEscuela.value = actual;
  }

  function filtrados() {
    var texto = buscar.value.trim().toLowerCase();
    return registros.filter(function (r) {
      if (filtroEscuela.value && r.escuela !== filtroEscuela.value) return false;
      if (filtroNivel.value === "__sin_nivel__" && r.nivel) return false;
      if (filtroNivel.value && filtroNivel.value !== "__sin_nivel__" &&
          r.nivel !== filtroNivel.value) return false;
      if (texto) {
        var todo = [r.nombre, r.escuela, r.entrenador, r.nivel, r.notas]
          .join(" ").toLowerCase();
        if (todo.indexOf(texto) === -1) return false;
      }
      return true;
    });
  }

  function pintar(modo) {
    var lista = filtrados();
    if (!lista.length) {
      tbody.innerHTML = '<tr><td colspan="10">' +
        (registros.length
          ? "Ningún registro coincide con la búsqueda o los filtros."
          : "Todavía no hay registros guardados en este navegador. " +
            "Si te registraste en otro dispositivo o en otra dirección " +
            "(por ejemplo, index.html con doble clic y admin.html en localhost), " +
            "aquí no se verá hasta conectar Firebase. Para cargar los de la " +
            "libreta, pulsa «Importar datos iniciales».") +
        "</td></tr>";
    } else {
    tbody.innerHTML = lista.map(function (r, i) {
      return "<tr>" +
        "<td>" + (i + 1) + "</td>" +
        "<td>" + escapar(r.nombre) + "</td>" +
        "<td>" + escapar(r.escuela) + "</td>" +
        "<td>" + escapar(r.entrenador) + "</td>" +
        "<td>" + (r.peso == null ? "—" : escapar(r.peso) + " kg") + "</td>" +
        "<td>" + (r.edad == null ? "—" : escapar(r.edad)) + "</td>" +
        "<td>" + escapar(r.nivel || "—") + "</td>" +
        "<td>" + (r.peleas == null ? "—" : escapar(r.peleas)) + "</td>" +
        "<td>" + escapar(r.notas) + "</td>" +
        '<td><button type="button" class="chico secundario" data-editar="' +
          escapar(r.id) + '">Editar</button>' +
        '<button type="button" class="chico peligro" data-eliminar="' +
          escapar(r.id) + '">Eliminar</button></td>' +
        "</tr>";
    }).join("");
    }

    var modoTexto = (modo || StorageAdapter.modoActual()) === "firebase"
      ? "Firebase (compartido entre dispositivos)"
      : "localStorage (solo este navegador)";
    resumen.textContent =
      "Mostrando " + lista.length + " de " + registros.length +
      " registros. Almacenamiento: " + modoTexto + ".";
  }

  [buscar, filtroEscuela, filtroNivel].forEach(function (el) {
    el.addEventListener("input", function () { pintar(); });
    el.addEventListener("change", function () { pintar(); });
  });

  tbody.addEventListener("click", function (e) {
    var idEditar = e.target.getAttribute("data-editar");
    var idEliminar = e.target.getAttribute("data-eliminar");
    if (idEditar) abrirFormulario(idEditar);
    if (idEliminar) {
      var r = registros.filter(function (x) { return x.id === idEliminar; })[0];
      if (confirm("¿Eliminar el registro de " + (r ? r.nombre : "") + "?")) {
        StorageAdapter.eliminar(idEliminar)
          .then(cargar)
          .then(function () { mostrar(mensajePanel, "Registro eliminado.", "ok"); })
          .catch(function (error) {
            mostrar(mensajePanel, "No se pudo eliminar: " + error.message, "error");
          });
      }
    }
  });

  // ---------- Formulario agregar / editar ----------
  function campo(id) { return document.getElementById(id); }

  function abrirFormulario(id) {
    var r = id
      ? registros.filter(function (x) { return x.id === id; })[0]
      : null;
    document.getElementById("titulo-formulario").textContent =
      r ? "Editar participante" : "Agregar participante";
    campo("f-id").value = r ? r.id : "";
    campo("f-escuela").value = r ? r.escuela : "";
    campo("f-entrenador").value = r ? r.entrenador : "";
    campo("f-nombre").value = r ? r.nombre : "";
    campo("f-peso").value = r && r.peso != null ? r.peso : "";
    campo("f-edad").value = r && r.edad != null ? r.edad : "";
    campo("f-peleas").value = r && r.peleas != null ? r.peleas : "";
    campo("f-nivel").value = r ? r.nivel : "";
    campo("f-notas").value = r ? r.notas : "";
    mensajeFormulario.className = "mensaje";
    seccionFormulario.classList.remove("oculto");
    seccionFormulario.scrollIntoView({ behavior: "smooth" });
  }

  document.getElementById("btn-agregar").addEventListener("click", function () {
    abrirFormulario(null);
  });

  document.getElementById("btn-cancelar").addEventListener("click", function () {
    seccionFormulario.classList.add("oculto");
  });

  document.getElementById("form-admin").addEventListener("submit", function (e) {
    e.preventDefault();
    var id = campo("f-id").value;
    var datos = {
      escuela: campo("f-escuela").value.trim(),
      entrenador: campo("f-entrenador").value.trim(),
      nombre: campo("f-nombre").value.trim(),
      peso: campo("f-peso").value,
      edad: campo("f-edad").value,
      peleas: campo("f-peleas").value,
      nivel: campo("f-nivel").value,
      notas: campo("f-notas").value.trim()
    };
    if (!datos.escuela || !datos.nombre) {
      mostrar(mensajeFormulario, "Escuela y nombre son obligatorios.", "error");
      return;
    }
    var operacion = id
      ? StorageAdapter.actualizar(id, datos)
      : StorageAdapter.agregar(datos);
    operacion
      .then(function () {
        seccionFormulario.classList.add("oculto");
        return cargar();
      })
      .then(function () { mostrar(mensajePanel, "Registro guardado.", "ok"); })
      .catch(function (error) {
        mostrar(mensajeFormulario, "No se pudo guardar: " + error.message, "error");
      });
  });

  // ---------- Importar datos iniciales ----------
  document.getElementById("btn-importar").addEventListener("click", function () {
    mostrar(mensajePanel, "Importando datos iniciales…", "info");
    // datos-iniciales.js ya viene cargado en admin.html, así importar
    // funciona también abriendo los archivos con doble clic (file://),
    // donde fetch("datos-iniciales.json") suele estar bloqueado.
    var obtener = Array.isArray(window.DATOS_INICIALES)
      ? Promise.resolve(window.DATOS_INICIALES)
      : fetch("datos-iniciales.json")
          .then(function (respuesta) {
            if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
            return respuesta.json();
          })
          .then(function (datos) {
            return Array.isArray(datos) ? datos : datos.registros;
          });
    obtener
      .then(function (lista) {
        return StorageAdapter.importar(lista);
      })
      .then(function (resultado) {
        return cargar().then(function () {
          mostrar(
            mensajePanel,
            "Importación lista: " + resultado.agregados + " agregados, " +
            resultado.omitidos + " omitidos por duplicado.",
            "ok"
          );
        });
      })
      .catch(function (error) {
        console.error(error);
        mostrar(
          mensajePanel,
          "No se pudo importar. Revisa que datos-iniciales.js esté en la " +
          "misma carpeta que admin.html. Detalle: " + error.message,
          "error"
        );
      });
  });

  // ---------- Exportar CSV ----------
  document.getElementById("btn-exportar").addEventListener("click", function () {
    var lista = filtrados();
    var encabezados = ["escuela", "entrenador", "nombre", "peso_kg", "edad",
                       "nivel", "peleas", "notas", "creado_en"];
    function celda(v) {
      var texto = v == null ? "" : String(v);
      return '"' + texto.replace(/"/g, '""') + '"';
    }
    var lineas = [encabezados.join(",")];
    lista.forEach(function (r) {
      lineas.push([r.escuela, r.entrenador, r.nombre, r.peso, r.edad,
                   r.nivel, r.peleas, r.notas, r.creadoEn].map(celda).join(","));
    });
    // BOM para que Excel lea bien los acentos
    var blob = new Blob(["\uFEFF" + lineas.join("\r\n")],
                        { type: "text/csv;charset=utf-8" });
    var enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = "registros-boxeo.csv";
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  });
})();
