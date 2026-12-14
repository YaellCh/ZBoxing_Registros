// ============================================================
// storage.js — Adaptador de almacenamiento
// ------------------------------------------------------------
// Si config.js trae configuración de Firebase, usa Firestore.
// Si no, usa localStorage del navegador.
//
// API (todas devuelven promesas):
//   StorageAdapter.init()            -> { modo: "firebase" | "local" }
//   StorageAdapter.agregar(registro) -> registro guardado (con id)
//   StorageAdapter.listar()          -> arreglo de registros
//   StorageAdapter.actualizar(id, cambios)
//   StorageAdapter.eliminar(id)
//   StorageAdapter.importar(registros) -> { agregados, omitidos }
// ============================================================

(function () {
  var CLAVE_LOCAL = "registroBoxeo.registros.v1";
  var COLECCION = "registros";
  var modo = "local";
  var db = null;
  var listo = null;

  function nuevoId() {
    return "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  }

  function normalizar(r) {
    return {
      id: r.id || nuevoId(),
      escuela: (r.escuela || "").trim(),
      entrenador: (r.entrenador || "").trim(),
      nombre: (r.nombre || "").trim(),
      peso: r.peso === "" || r.peso == null ? null : Number(r.peso),
      edad: r.edad === "" || r.edad == null ? null : Number(r.edad),
      nivel: r.nivel || "",
      peleas: r.peleas === "" || r.peleas == null ? null : Number(r.peleas),
      notas: (r.notas || "").trim(),
      creadoEn: r.creadoEn || new Date().toISOString()
    };
  }

  // ---------- localStorage ----------
  function leerLocal() {
    try {
      var texto = localStorage.getItem(CLAVE_LOCAL);
      return texto ? JSON.parse(texto) : [];
    } catch (e) {
      return [];
    }
  }

  function guardarLocal(registros) {
    localStorage.setItem(CLAVE_LOCAL, JSON.stringify(registros));
  }

  // ---------- Firebase ----------
  function cargarScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("No se pudo cargar " + src)); };
      document.head.appendChild(s);
    });
  }

  function iniciarFirebase(config) {
    var base = "https://www.gstatic.com/firebasejs/10.12.2/";
    return cargarScript(base + "firebase-app-compat.js")
      .then(function () { return cargarScript(base + "firebase-firestore-compat.js"); })
      .then(function () {
        if (!firebase.apps.length) firebase.initializeApp(config);
        db = firebase.firestore();
        modo = "firebase";
      });
  }

  function init() {
    if (listo) return listo;
    var config = (window.APP_CONFIG || {}).firebase;
    if (config && config.apiKey && config.projectId) {
      listo = iniciarFirebase(config)
        .then(function () { return { modo: modo }; })
        .catch(function (error) {
          console.warn("Firebase no disponible, se usa localStorage:", error);
          modo = "local";
          return { modo: modo, error: error.message };
        });
    } else {
      modo = "local";
      listo = Promise.resolve({ modo: modo });
    }
    return listo;
  }

  function agregar(registro) {
    return init().then(function () {
      var r = normalizar(registro);
      if (modo === "firebase") {
        var datos = Object.assign({}, r);
        delete datos.id;
        return db.collection(COLECCION).add(datos).then(function (ref) {
          r.id = ref.id;
          return r;
        });
      }
      var registros = leerLocal();
      registros.push(r);
      guardarLocal(registros);
      return r;
    });
  }

  function listar() {
    return init().then(function () {
      if (modo === "firebase") {
        return db.collection(COLECCION).get().then(function (snap) {
          var registros = [];
          snap.forEach(function (doc) {
            var r = doc.data();
            r.id = doc.id;
            registros.push(normalizar(r));
          });
          return registros;
        });
      }
      return leerLocal().map(normalizar);
    });
  }

  function actualizar(id, cambios) {
    return init().then(function () {
      var limpio = normalizar(Object.assign({}, cambios, { id: id }));
      if (modo === "firebase") {
        var datos = Object.assign({}, limpio);
        delete datos.id;
        return db.collection(COLECCION).doc(id).set(datos, { merge: true })
          .then(function () { return limpio; });
      }
      var registros = leerLocal().map(function (r) {
        return r.id === id ? limpio : r;
      });
      guardarLocal(registros);
      return limpio;
    });
  }

  function eliminar(id) {
    return init().then(function () {
      if (modo === "firebase") {
        return db.collection(COLECCION).doc(id).delete();
      }
      guardarLocal(leerLocal().filter(function (r) { return r.id !== id; }));
    });
  }

  function llaveDuplicado(r) {
    return [r.nombre, r.escuela, r.peso, r.edad]
      .map(function (v) { return String(v == null ? "" : v).toLowerCase().trim(); })
      .join("|");
  }

  // Importa registros omitiendo duplicados (mismo nombre+escuela+peso+edad)
  function importar(registrosNuevos) {
    return listar().then(function (existentes) {
      var vistos = {};
      existentes.forEach(function (r) { vistos[llaveDuplicado(r)] = true; });
      var porAgregar = [];
      var omitidos = 0;
      registrosNuevos.forEach(function (r) {
        var limpio = normalizar(r);
        var llave = llaveDuplicado(limpio);
        if (vistos[llave]) {
          omitidos++;
        } else {
          vistos[llave] = true;
          porAgregar.push(limpio);
        }
      });
      var cadena = Promise.resolve();
      porAgregar.forEach(function (r) {
        cadena = cadena.then(function () { return agregar(r); });
      });
      return cadena.then(function () {
        return { agregados: porAgregar.length, omitidos: omitidos };
      });
    });
  }

  window.StorageAdapter = {
    init: init,
    agregar: agregar,
    listar: listar,
    actualizar: actualizar,
    eliminar: eliminar,
    importar: importar,
    modoActual: function () { return modo; }
  };
})();
