// ====================================
// Creacion de clases =================
// ====================================
class Item {
    constructor({ nombre, descripcion, usar, tipo }) {
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.usar = usar;
        this.tipo = tipo;
    }
}

class Arma extends Item {
    constructor({ nombre, descripcion, tipo, modificadorDaño, tipoDaño }) {
        super({ nombre, descripcion, usar: null, tipo });
        this.modificadorDaño = modificadorDaño;
        this.tipoDaño = tipoDaño;
    }

    equiparArma(entidad) {
        if (entidad.arma) {
            if (entidad.arma.tipoDaño === "fisico") {
                entidad.fuerza = entidad.fuerza - entidad.arma.modificadorDaño;
            }
            else if (entidad.arma.tipoDaño === "magico") {
                entidad.inteligencia = entidad.inteligencia - entidad.arma.modificadorDaño;
            }
            entidad.arma = null;
        }

        entidad.arma = this;
        if (this.tipoDaño === "fisico") {
            entidad.fuerza = entidad.fuerza + this.modificadorDaño;
        }
        else if (this.tipoDaño === "magico") {
            entidad.inteligencia = entidad.inteligencia + this.modificadorDaño;
        }
    }

    toString() {
        return `${this.nombre} - ${this.descripcion} (Tipo: ${this.tipo}, Daño: +${this.modificadorDaño})`;
    }
}

class Armadura extends Item {
    constructor({ nombre, descripcion, tipo, modificadorDefensa }) {
        super({ nombre, descripcion, usar: null, tipo });
        this.modificadorDefensa = modificadorDefensa;
    }

    equiparArmadura(entidad) {
        if (entidad.armadura) {
            entidad.resistencia = entidad.resistencia - entidad.armadura.modificadorDefensa;
            entidad.armadura = null;
        }
        entidad.armadura = this;
        entidad.resistencia = entidad.resistencia + this.modificadorDefensa;
    }

    toString() {
        return `${this.nombre} - ${this.descripcion} (Defensa: +${this.modificadorDefensa})`;
    }
}

class Inventario {
    constructor() {
        this.items = [];
    }

    agregarItem(item) {
        this.items.push(item);
    }
}

class Habilidad {
    constructor({ nombre, descripcion, costoMagia, usar, tipo }) {
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.costoMagia = costoMagia;
        this.usar = usar;
        this.tipo = tipo;
    }
}

class Entidad {
    constructor({ nombre, nivel, saludActual, saludMaxima, magiaActual, magiaMaxima, fuerza, inteligencia, resistencia, inventario, habilidades, arma, armadura, spriteUrl, modificadoresEstado }) {
        this.nombre = nombre;
        this.nivel = nivel;
        this.saludActual = saludActual;
        this.saludMaxima = saludMaxima;
        this.magiaActual = magiaActual;
        this.magiaMaxima = magiaMaxima;
        this.inventario = inventario;
        this.fuerza = fuerza;
        this.inteligencia = inteligencia;
        this.resistencia = resistencia;
        this.habilidades = habilidades;
        this.spriteUrl = spriteUrl;
        this.modificadoresEstado = modificadoresEstado;
        arma.equiparArma(this);
        armadura.equiparArmadura(this);
    }

    async comprobarModificadoresEstado(textosInfo) {
        console.log("Comprobando modificadores de estado para " + this.nombre);
        console.log(this.modificadoresEstado);

        for (let indice = this.modificadoresEstado.length - 1; indice >= 0; indice--) {
            let modificadorActual = this.modificadoresEstado[indice];

            if (modificadorActual.tipo === "singular" && !modificadorActual.aplicado) {
                let textoAplicar = modificadorActual.funcionAplicar(this);
                textosInfo.push(textoAplicar);
                modificadorActual.aplicado = true;
            }

            if (modificadorActual.tipo === "repetible") {
                let textoAplicar = modificadorActual.funcionAplicar(this);
                textosInfo.push(textoAplicar);
            }

            modificadorActual.duracionActual = modificadorActual.duracionActual - 1;
            if (modificadorActual.duracionActual <= 0) {
                this.modificadoresEstado.splice(indice, 1);
                let textoRemover = modificadorActual.funcionRemover(this);
                textosInfo.push(textoRemover);
            }
        }
    }

    async atacar(entidadObjetivo) {
        let dañoBase = this.fuerza - entidadObjetivo.resistencia;
        if (dañoBase < 0) {
            dañoBase = 0;
        }
        entidadObjetivo.saludActual = entidadObjetivo.saludActual - dañoBase;
        return `${this.nombre} ataca a ${entidadObjetivo.nombre}, causando ${dañoBase} puntos de daño.`;
    }

    toString() {
        return `${this.nombre} - Salud: ${this.saludActual}/${this.saludMaxima}, Magia: ${this.magiaActual}/${this.magiaMaxima}, Fuerza: ${this.fuerza}, Inteligencia: ${this.inteligencia}, Resistencia: ${this.resistencia}`;
    }
}

class Jugador extends Entidad {
    constructor({ nombre, nivel, saludActual, saludMaxima, magiaActual, magiaMaxima, fuerza, inteligencia, resistencia, inventario, habilidades, arma, armadura, spriteUrl, modificadoresEstado, experiencia, experienciaSiguienteNivel }) {
        super({ nombre, nivel, saludActual, saludMaxima, magiaActual, magiaMaxima, fuerza, inteligencia, resistencia, inventario, habilidades, arma, armadura, spriteUrl, modificadoresEstado });
        this.experiencia = experiencia;
        this.experienciaSiguienteNivel = experienciaSiguienteNivel;
    }

    toString() {
        return `${super.toString()}, Nivel: ${this.nivel}, Experiencia: ${this.experiencia}/${this.experienciaSiguienteNivel}`;
    }
}

class Enemigo extends Entidad {
    constructor({ nombre, nivel, saludActual, saludMaxima, magiaActual, magiaMaxima, fuerza, inteligencia, resistencia, inventario, habilidades, arma, armadura, spriteUrl, modificadoresEstado, experienciaRecompensa }) {
        super({ nombre, nivel, saludActual, saludMaxima, magiaActual, magiaMaxima, fuerza, inteligencia, resistencia, inventario, habilidades, arma, armadura, spriteUrl, modificadoresEstado });
        this.experienciaRecompensa = experienciaRecompensa;
    }

    toString() {
        return `${super.toString()}, Nivel: ${this.nivel}, Experiencia Recompensa: ${this.experienciaRecompensa}`;
    }
}

class efectoEstado {
    constructor({ nombre, descripcion, duracionActual, tipo, aplicado, funcionAplicar, funcionRemover }) {
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.duracionActual = duracionActual;
        this.tipo = tipo;
        this.aplicado = aplicado;
        this.funcionAplicar = funcionAplicar;
        this.funcionRemover = funcionRemover;
    }


}

// para optimizar podria hacer clases para encuentros de tipo combate, evento MAYBE LATER
class Encuentro {
    constructor({ enemigo, texto, estado, tipo, funcionEvento }) {
        this.enemigo = enemigo;
        this.texto = texto;
        this.estado = estado;
        this.tipo = tipo;
        this.funcionEvento = funcionEvento;
    }
}

// ====================================
// Creacion de objetos inventario =====
// ====================================
function crearPocionVidaPequena() {
    let pocionVidaPequena = new Item({
        nombre: "Poción de Vida Pequeña",
        descripcion: "Restaura 20 puntos de salud al usarla.",
        tipo: "consumible",
        usar: function (entidad) {
            let saludRestaurada = 20;
            entidad.saludActual = entidad.saludActual + saludRestaurada;
            if (entidad.saludActual > entidad.saludMaxima) {
                entidad.saludActual = entidad.saludMaxima;
            }
            return `${entidad.nombre} usa una Poción de Vida Pequeña y restaura ${saludRestaurada} puntos de salud.`;
        }
    });
    return pocionVidaPequena;
}



let manzanaPodrida = new Item({
    nombre: "Manzana Podrida",
    descripcion: "Restaura 5 puntos de salud al comerla.",
    tipo: "consumible",
    usar: function (entidad) {
        let saludRestaurada = 5;
        entidad.saludActual = entidad.saludActual + saludRestaurada;
        if (entidad.saludActual > entidad.saludMaxima) {
            entidad.saludActual = entidad.saludMaxima;
        }
        return `${entidad.nombre} come una Manzana Podrida de su inventario y restaura ${saludRestaurada} puntos de salud.`;
    }
});

let espadaGoblin = new Arma({
    nombre: "Espada de Goblin",
    descripcion: "Una espada oxidada utilizada por goblins.",
    tipo: "Arma",
    modificadorDaño: 5,
    tipoDaño: "fisico"
});

let haraposSucios = new Armadura({
    nombre: "Harapos Sucios",
    descripcion: "Ropa desgastada que ofrece poca protección.",
    tipo: "Armadura",
    modificadorDefensa: 2
});

let tenedorCasiTridente = new Arma({
    nombre: "Tenedor Casi Tridente",
    descripcion: "Un tenedor grande que casi parece un tridente demoníaco.",
    tipo: "Arma",
    modificadorDaño: 4,
    tipoDaño: "fisico"
});

let espadaBasica = new Arma({
    nombre: "Espada básica",
    descripcion: "Una espada simple pero confiable.",
    tipo: "Arma",
    modificadorDaño: 5,
    tipoDaño: "fisico"
});

let bastonAntiguo = new Arma({
    nombre: "Bastón antiguo",
    descripcion: "Un bastón mágico que aumenta el poder de los hechizos.",
    tipo: "Arma",
    modificadorDaño: 3,
    tipoDaño: "magico"
});

let armaduraCuero = new Armadura({
    nombre: "Armadura de cuero",
    descripcion: "Armadura ligera que ofrece protección básica.",
    tipo: "Armadura",
    modificadorDefensa: 3
});

let togaBasica = new Armadura({
    nombre: "Toga básica",
    descripcion: "Una toga simple que ofrece poca protección.",
    tipo: "Armadura",
    modificadorDefensa: 2
});

let espadaAfilada = new Arma({
    nombre: "Espada Afilada",
    descripcion: "Una espada bien afilada que corta con facilidad.",
    tipo: "Arma",
    modificadorDaño: 8,
    tipoDaño: "fisico"
});

let armaduraBosque = new Armadura({
    nombre: "Armadura del Bosque",
    descripcion: "Armadura ligera hecha de materiales naturales del bosque.",
    tipo: "Armadura",
    modificadorDefensa: 5
});

let ramasAfiladas = new Arma({
    nombre: "Ramas Afiladas",
    descripcion: "Manos de ramas afiladas que pueden causar daño cortante.",
    tipo: "Arma",
    modificadorDaño: 6,
    tipoDaño: "fisico"
});

// ====================================
// Creacion de objetos habilidad ======
// ====================================
let punzadaPerversa = new Habilidad({
    nombre: "Punzada Perversa",
    descripcion: "Una habilidad que permite al jugador realizar un ataque rápido y preciso, causando daño adicional al enemigo.",
    costoMagia: 5,
    usar: function (entidad1, entidad2) {
        let dañoHabilidad = Math.floor((entidad1.fuerza * 1.2) - entidad2.resistencia);
        if (dañoHabilidad < 0) {
            dañoHabilidad = 0;
        }
        entidad2.saludActual = entidad2.saludActual - dañoHabilidad;

        if (!entidad2.modificadoresEstado.some(mod => mod.nombre === "Veneno de Goblin")) {
            entidad2.modificadoresEstado.push(venenoGoblin);
        } else {
            entidad2.modificadoresEstado.forEach(function (mod) {
                if (mod.nombre === "Veneno de Goblin") {
                    mod.duracionActual = 4;
                }
            });
        }

        return [`${entidad1.nombre} usa Punzada Perversa en ${entidad2.nombre}, causando ${dañoHabilidad} puntos de daño.`];
    },
    tipo: "ofensiva"
});

let aceleronAdrenalinico = new Habilidad({
    nombre: "Acelerón Adrenalinico",
    descripcion: "Aumenta la fuerza del usuario durante el combate.",
    costoMagia: 5,
    usar: function (entidad) {
        entidad.fuerza = entidad.fuerza + 5;
        entidad.saludActual = entidad.saludActual + 5;
        return [`${entidad.nombre} se llena de adrenalina, aumentando su fuerza en 5 puntos temporalmente y aumentando su salud por sobre sus limites.`];
    },
    tipo: "ofensiva"
});

let potentStrike = new Habilidad({
    nombre: "Potent Strike",
    descripcion: "Un golpe poderoso que inflige daño adicional al enemigo.",
    costoMagia: 10,
    usar: function (entidad1, entidad2) {
        let dañoHabilidad = Math.floor((entidad1.fuerza * 1.5) - entidad2.resistencia);
        if (dañoHabilidad < 0) {
            dañoHabilidad = 0;
        }
        entidad2.saludActual = entidad2.saludActual - dañoHabilidad;
        return [`${entidad1.nombre} usa Potent Strike en ${entidad2.nombre}, causando ${dañoHabilidad} puntos de daño.`];
    },
    tipo: "ofensiva"
});

let golpeEscudo = new Habilidad({
    nombre: "Golpe con Escudo",
    descripcion: "Un ataque que utiliza el escudo para golpear al enemigo, causando daño moderado.",
    costoMagia: 8,
    usar: function (entidad1, entidad2) {
        let dañoHabilidad = Math.floor((entidad1.resistencia * 1.3) - entidad2.resistencia);
        if (dañoHabilidad < 0) {
            dañoHabilidad = 0;
        }
        entidad2.saludActual = entidad2.saludActual - dañoHabilidad;

        if (!entidad2.modificadoresEstado.some(mod => mod.nombre === "Debilitado por Escudo")) {
            entidad2.modificadoresEstado.push(debilitadoEscudo);
        } else {
            entidad2.modificadoresEstado.forEach(function (mod) {
                if (mod.nombre === "Debilitado por Escudo") {
                    mod.duracionActual = 4;
                }
            });
        }

        return [`${entidad1.nombre} usa Golpe con Escudo en ${entidad2.nombre}, causando ${dañoHabilidad} puntos de daño.`];
    },
    tipo: "ofensiva"
});

let magiaFeérica = new Habilidad({
    nombre: "Magia Feérica",
    descripcion: "Lanza un hechizo mágico que inflige daño mágico al enemigo.",
    costoMagia: 12,
    usar: function (entidad1, entidad2) {
        let dañoHabilidad = Math.floor((entidad1.inteligencia * 1.7) - entidad2.resistencia);
        if (dañoHabilidad < 0) {
            dañoHabilidad = 0;
        }
        entidad2.saludActual = entidad2.saludActual - dañoHabilidad;
        return [`${entidad1.nombre} usa Magia Feérica en ${entidad2.nombre}, causando ${dañoHabilidad} puntos de daño mágico.`];
    },
    tipo: "ofensiva"
});

let fireball = new Habilidad({
    nombre: "Fireball",
    descripcion: "Lanza una bola de fuego que inflige daño mágico al enemigo.",
    costoMagia: 15,
    usar: function (entidad1, entidad2) {
        let dañoHabilidad = Math.floor((entidad1.inteligencia * 2) - entidad2.resistencia);
        if (dañoHabilidad < 0) {
            dañoHabilidad = 0;
        }
        entidad2.saludActual = entidad2.saludActual - dañoHabilidad;
        return [`${entidad1.nombre} usa Fireball en ${entidad2.nombre}, causando ${dañoHabilidad} puntos de daño mágico.`];
    },
    tipo: "ofensiva"
});

let arcaneMissiles = new Habilidad({
    nombre: "Arcane Missiles",
    descripcion: "Dispara tres misiles arcanos que infligen daño mágico al enemigo.",
    costoMagia: 20,
    usar: function (entidad1, entidad2) {
        let listasTextos = [];
        // generar numero aleatorio entre 1 y 3
        for (let misil = 1; misil <= 3; misil++) {
            let modificadorDaño = Math.floor(Math.random() * 3) + 1;
            let dañoMisil = Math.floor((entidad1.inteligencia * modificadorDaño) - entidad2.resistencia);
            if (dañoMisil < 0) {
                dañoMisil = 0;
            }
            entidad2.saludActual = entidad2.saludActual - dañoMisil;
            listasTextos.push(`${entidad1.nombre} lanza el misil arcano ${misil}, causando ${dañoMisil} puntos de daño mágico a ${entidad2.nombre}.`);
        }

        return listasTextos;
    },
    tipo: "ofensiva"
});

// ====================================
// ==== creacion de objetos efectos Estado
// ====================================
let debilitadoEscudo = new efectoEstado({
    nombre: "Debilitado por Escudo",
    descripcion: "La defensa del enemigo se reduce temporalmente debido a un golpe con escudo.",
    duracionActual: 4,
    tipo: "singular",
    aplicado: false,
    funcionAplicar: function (entidad) {
        entidad.resistencia = entidad.resistencia - 3;
        return `${entidad.nombre} está debilitado por un golpe con escudo. Resistencia -3.`;
    },
    funcionRemover: function (entidad) {
        entidad.resistencia = entidad.resistencia + 3;
        this.duracionActual = 4;
        this.aplicado = false;
        return `${entidad.nombre} ya no está debilitado por un golpe con escudo. Resistencia +3.`;
    }
});

let venenoGoblin = new efectoEstado({
    nombre: "Veneno de Goblin",
    descripcion: "El enemigo sufre daño continuo debido al veneno de un goblin.",
    duracionActual: 4,
    tipo: "repetible",
    aplicado: true,
    funcionAplicar: function (entidad) {
        // daño aleatorio entre 5% y 10% de la salud maxima
        let dañoVeneno = Math.floor(entidad.saludMaxima * (Math.random() * (0.10 - 0.05) + 0.05));
        entidad.saludActual = entidad.saludActual - dañoVeneno;
        return `${entidad.nombre} sufre ${dañoVeneno} puntos de daño por el veneno del goblin.`;
    },
    funcionRemover: function (entidad) {
        this.duracionActual = 4;
        return `${entidad.nombre} ya no sufre los efectos del veneno del goblin.`;
    }
});



// ====================================
// ==== creacion de objetos entidades =
// ====================================
function crearImp() {
    return new Enemigo({
        nombre: "Imp",
        nivel: 1,
        saludActual: 25,
        saludMaxima: 25,
        magiaActual: 10,
        magiaMaxima: 10,
        fuerza: 5,
        inteligencia: 7,
        resistencia: 3,
        inventario: new Inventario(),
        habilidades: [],
        arma: tenedorCasiTridente,
        armadura: haraposSucios,
        experienciaRecompensa: 25,
        spriteUrl: "sprites/imp.svg",
        modificadoresEstado: []
    });
}

function crearGoblin() {
    let goblin = new Enemigo({
        nombre: "Goblin",
        nivel: 1,
        saludActual: 30,
        saludMaxima: 30,
        magiaActual: 10,
        magiaMaxima: 10,
        fuerza: 8,
        inteligencia: 3,
        resistencia: 4,
        inventario: new Inventario(),
        habilidades: [punzadaPerversa, aceleronAdrenalinico],
        arma: espadaGoblin,
        armadura: haraposSucios,
        experienciaRecompensa: 20,
        spriteUrl: "sprites/goblin.svg",
        modificadoresEstado: []
    });

    goblin.inventario.agregarItem(manzanaPodrida);
    return goblin;
}

function crearDriade() {
    let driade = new Enemigo({
        nombre: "Driade",
        nivel: 2,
        saludActual: 40,
        saludMaxima: 40,
        magiaActual: 30,
        magiaMaxima: 30,
        fuerza: 6,
        inteligencia: 10,
        resistencia: 5,
        inventario: new Inventario(),
        habilidades: [magiaFeérica],
        arma: ramasAfiladas,
        armadura: armaduraBosque,
        experienciaRecompensa: 40,
        spriteUrl: "sprites/driade.svg",
        modificadoresEstado: []
    });
    driade.inventario.agregarItem(crearPocionVidaPequena());
    driade.inventario.agregarItem(crearPocionVidaPequena());
    driade.inventario.agregarItem(armaduraBosque);
    return driade;
}

// ====================================
// Creacion objetos encuentro =========
// ====================================
function crearEncuentroGoblin() {
    return new Encuentro({
        enemigo: crearGoblin(),
        texto: "La siguiente habitación está oscura y huele a humedad...De repente, un goblin salta desde las sombras, blandiendo su espada oxidada y gruñendo con hostilidad.",
        estado: "No explorado",
        tipo: "combate",
        funcionEvento: null
    });
}

function crearEncuentroImp() {
    return new Encuentro({
        enemigo: crearImp(),
        texto: "Mientras avanzas por el pasillo, escuchas un chillido agudo que resuena en las paredes de piedra. De repente, un pequeño imp aparece frente a ti, con ojos brillantes y una sonrisa traviesa, listo para atacar.",
        estado: "No explorado",
        tipo: "combate",
        funcionEvento: null
    });
}

function crearEncPasillo() {
    return new Encuentro({
        enemigo: null,
        texto: "Un pasillo vacío",
        estado: "No explorado",
        tipo: "vacio",
        funcionEvento: null
    });
}

function crearEncNadie() {
    return new Encuentro({
        enemigo: null,
        texto: "No hay nada de interés aquí.",
        estado: "No explorado",
        tipo: "vacio",
        funcionEvento: null
    });
}

function crearEncDriade() {
    let encuentroDriade = new Encuentro({
        enemigo: crearDriade(),
        texto: "Una driade aparece frente a ti, te mira fijamente sin hacer ningun movimiento",
        estado: "No explorado",
        tipo: "evento",
        funcionEvento: function (entidad, enemigo, accion) {
            if (accion === "atacar") {
                this.tipo = "combate";
                this.texto = "La driade se pone en posición de combate.";
                return {
                    "resultado": "combate",
                    "textos": [
                        "Embistes de manera imprevista, atacando a la driade.",
                        "La driade esquiva tu ataque y se prepara para defenderse parece decepcionada.",
                        "Levantas tu arma listo para el combate."
                    ]
                }

            } else if (accion === "investigar") {
                this.estado = "Explorado";
                this.texto = "La driade ya no está aquí.";
                entidad.fuerza = entidad.fuerza + 5;
                entidad.inteligencia = entidad.inteligencia + 5;
                return {
                    "resultado": "pasivo",
                    "textos": [
                        `Decides quedarte y observar a la driade con cautela.`,
                        `Despues de un momento la driade parece percibir tu intencion pacifica y se relaja.`,
                        `La driade hace un gesto de aprobacion y te otorga la bendicion del bosque antes de desaparecer. +5 fuerza +5 inteligencia.`
                    ]
                }

            } else if (accion === "ignorar") {
                this.estado = "Explorado";
                this.texto = "La driade ya no está aquí.";
                return {
                    "resultado": "pasivo",
                    "textos": [
                        `Decides ignorar a la driade y continuar tu camino.`,
                        `Te alejas cuidadosamente sin hacer movimientos bruscos.`,
                        `Al mirar atras ya no ves a la driade`
                    ]
                }
            }
        }
    });

    return encuentroDriade;
}

let encuentroColision = new Encuentro({
    enemigo: null,
    texto: null,
    estado: null,
    tipo: "colision",
    funcionEvento: null
});

let encuentroPasillo1 = new Encuentro({
    enemigo: null,
    texto: "Un pasillo vacío",
    estado: "Explorado",
    tipo: "vacio",
    funcionEvento: null
});


// ====================================
// Funciones de actualizacion de display
// ====================================
function updateDisplayJugador() {
    document.getElementById("nombreJugador").innerText = jugador.nombre;
    document.getElementById("nivelJugador").innerText = `Nivel: ${jugador.nivel}`;
    document.getElementById("saludJugador").innerText = `Salud: ${jugador.saludActual}/${jugador.saludMaxima}`;
    document.getElementById("magiaJugador").innerText = `Magia: ${jugador.magiaActual}/${jugador.magiaMaxima}`;
    document.getElementById("fuerzaJugador").innerText = `Fuerza: ${jugador.fuerza}`;
    document.getElementById("inteligenciaJugador").innerText = `Inteligencia: ${jugador.inteligencia}`;
    document.getElementById("defensaJugador").innerText = `Resistencia: ${jugador.resistencia}`;
    document.getElementById("experienciaJugador").innerText = `Experiencia: ${jugador.experiencia}/${jugador.experienciaSiguienteNivel}`;
}

async function updateDisplayMapa() {
    let divMapa = document.getElementById("mapa");
    // cantidad de filas
    let filas = mapa.length;
    // cantidad de columnas
    let columnas = mapa[0].length;

    divMapa.style.gridTemplateRows = `repeat(${filas}, 1fr)`;
    divMapa.style.gridTemplateColumns = `repeat(${columnas}, 1fr)`;

    divMapa.innerHTML = "";
    for (let fila = 0; fila < filas; fila = fila + 1) {
        for (let columna = 0; columna < columnas; columna = columna + 1) {
            let encuentroActual = mapa[fila][columna];

            let celda = document.createElement("div");

            if (encuentroActual.tipo === "colision") {

            } else {
                if (encuentroActual.estado === "No explorado") {

                } else {

                    celda.classList.add("celdaMapa");
                    if (posicionJugador.x === columna && posicionJugador.y === fila) {
                        let url = jugador.spriteUrl;
                        let imgSprite = document.createElement("img");
                        imgSprite.src = url
                        celda.appendChild(imgSprite);
                        celda.firstChild.classList.add("spriteMapa");

                    } else {
                        celda.innerText = "O";
                    }
                }
            }
            divMapa.appendChild(celda);
        }
    }
}

function updateDisplayEnemigo() {
    document.getElementById("nombreEnemigo").innerText = encuentroActual.enemigo.nombre;
    document.getElementById("saludEnemigo").innerText = `Salud: ${encuentroActual.enemigo.saludActual}/${encuentroActual.enemigo.saludMaxima}`;
    document.getElementById("magiaEnemigo").innerText = `Magia: ${encuentroActual.enemigo.magiaActual}/${encuentroActual.enemigo.magiaMaxima}`;
    document.getElementById("fuerzaEnemigo").innerText = `Fuerza: ${encuentroActual.enemigo.fuerza}`;
    document.getElementById("defensaEnemigo").innerText = `Resistencia: ${encuentroActual.enemigo.resistencia}`;
    document.getElementById("nivelEnemigo").innerText = `Nivel: ${encuentroActual.enemigo.nivel}`;
}

function updateDisplayControles(estadoJugador) {
    listaContenedoresControles = [
        document.getElementById("controlesBasicos"),
        document.getElementById("controlesInventario"),
        document.getElementById("controlesCombate"),
        document.getElementById("controlesEvento"),
        document.getElementById("controlesHabilidades")
    ];


    if (estadoJugador === "exploracion") {
        listaContenedoresControles.forEach(function (contenedor) {
            contenedor.style.display = "none";
            if (contenedor.id === "controlesBasicos") {
                contenedor.style.display = "block";
            }
        });

    } else if (estadoJugador === "inventario") {
        listaContenedoresControles.forEach(function (contenedor) {
            contenedor.style.display = "none";
            if (contenedor.id === "controlesInventario") {
                contenedor.style.display = "block";
            }
        });

    } else if (estadoJugador === "combate") {
        listaContenedoresControles.forEach(function (contenedor) {
            contenedor.style.display = "none";
            if (contenedor.id === "controlesCombate") {
                contenedor.style.display = "block";
            }
        });

    } else if (estadoJugador === "evento") {
        listaContenedoresControles.forEach(function (contenedor) {
            contenedor.style.display = "none";
            if (contenedor.id === "controlesEvento") {
                contenedor.style.display = "block";
            }
        });

    } else if (estadoJugador === "habilidades") {
        listaContenedoresControles.forEach(function (contenedor) {
            contenedor.style.display = "none";
            if (contenedor.id === "controlesHabilidades") {
                contenedor.style.display = "block";
            }
        });

    }
}

async function updateDisplayAll(estadoJugador) {

    updateDisplayControles(estadoJugador);

    let contenedoresInformacion = [
        document.getElementById("fieldsetJugador"),
        document.getElementById("fieldsetMapa"),
        document.getElementById("fieldsetEnemigo"),
        document.getElementById("fieldsetInventario"),
        document.getElementById("fieldsetHabilidades")
    ];

    if (estadoJugador === "exploracion") {
        contenedoresInformacion.forEach(function (contenedor) {
            if (contenedor.id === "fieldsetJugador") {
                contenedor.style.display = "grid";
            } else if (contenedor.id === "fieldsetMapa") {
                contenedor.style.display = "block";
            } else {
                contenedor.style.display = "none";
            }
        });
        updateDisplayJugador();
        await updateDisplayInfo("exploracion");
    } else if (estadoJugador === "inventario") {
        contenedoresInformacion.forEach(function (contenedor) {
            if (contenedor.id === "fieldsetEnemigo" || contenedor.id === "fieldsetJugador") {
                contenedor.style.display = "grid";
            } else if (contenedor.id === "fieldsetInventario") {
                contenedor.style.display = "block";
            } else {
                contenedor.style.display = "none";
            }
        });
        updateDisplayInventario();
        updateDisplayJugador();

    } else if (estadoJugador === "combate") {
        contenedoresInformacion.forEach(function (contenedor) {
            if (contenedor.id === "fieldsetJugador" || contenedor.id === "fieldsetEnemigo") {
                contenedor.style.display = "grid";
            } else {
                contenedor.style.display = "none";
            }
        });
        updateDisplayJugador();
        updateDisplayEnemigo();
        await updateDisplayInfo("combate");


    } else if (estadoJugador === "evento") {
        contenedoresInformacion.forEach(function (contenedor) {
            if (contenedor.id === "fieldsetJugador") {
                contenedor.style.display = "grid";
            } else {
                contenedor.style.display = "none";
            }
        });
        updateDisplayJugador();
        await updateDisplayInfo("evento");

    } else if (estadoJugador === "habilidades") {
        contenedoresInformacion.forEach(function (contenedor) {
            if (contenedor.id === "fieldsetEnemigo" || contenedor.id === "fieldsetJugador") {
                contenedor.style.display = "grid";
            } else if (contenedor.id === "fieldsetHabilidades") {
                contenedor.style.display = "block";
            } else {
                contenedor.style.display = "none";
            }
        });
        updateDisplayJugador();
        updateDisplayHabilidades();
    }
}

function updateDisplayInventario() {
    let divInventario = document.getElementById("inventario");
    divInventario.innerHTML = "";

    jugador.inventario.items.forEach(function (item) {
        let itemDiv = document.createElement("div");
        itemDiv.classList.add("itemInventario");
        if (jugador.inventario.items.indexOf(item) === itemSeleccionado) {
            itemDiv.classList.add("itemSeleccionado");
        }
        itemDiv.innerText = item.nombre;
        divInventario.appendChild(itemDiv);
    });
}

function updateDisplayHabilidades() {
    let divHabilidades = document.getElementById("habilidades");
    divHabilidades.innerHTML = "";
    jugador.habilidades.forEach(function (habilidad) {
        let habilidadDiv = document.createElement("div");
        habilidadDiv.classList.add("habilidadItem");
        if (jugador.habilidades.indexOf(habilidad) === habilidadSeleccionada) {
            habilidadDiv.classList.add("habilidadSeleccionada");
        }
        habilidadDiv.innerText = habilidad.nombre;
        divHabilidades.appendChild(habilidadDiv);
    });
}

async function updateDisplayInfo(tipo, info) {

    if (tipo === "examinarObjeto" || tipo === "examinarHabilidad" || tipo === "accionInventario") {
        let infoElement = document.getElementById("infoEncuentro");
        infoElement.innerText = "";

        for (const texto of info) {

            if (texto === info[0]) {
                infoElement.innerText = infoElement.innerText + texto;
            } else {
                infoElement.innerText = infoElement.innerText + "\n\n" + texto;
            }

            await new Promise(resolve => setTimeout(resolve, 1000));
        }

    } else if (encuentroActual.estado === "No explorado") {
        if (tipo === "combate") {
            let infoElement = document.getElementById("infoEncuentro");
            infoElement.innerText = "";

            let url = encuentroActual.enemigo.spriteUrl;
            let spriteEnemigoDiv = document.getElementById("spriteEncuentro");
            spriteEnemigoDiv.style.display = "block";
            spriteEnemigoDiv.innerHTML = "";
            let imgSprite = document.createElement("img");
            imgSprite.src = url;
            imgSprite.classList.add("spriteEncuentro");
            spriteEnemigoDiv.appendChild(imgSprite);
            document.getElementById("infoEncuentro").innerText = encuentroActual.texto;

        } else if (tipo === "evento") {
            let url = encuentroActual.enemigo.spriteUrl;
            let spriteEnemigoDiv = document.getElementById("spriteEncuentro");
            spriteEnemigoDiv.style.display = "block";
            spriteEnemigoDiv.innerHTML = "";
            let imgSprite = document.createElement("img");
            imgSprite.src = url;
            imgSprite.classList.add("spriteEncuentro");
            spriteEnemigoDiv.appendChild(imgSprite);
            document.getElementById("infoEncuentro").innerText = encuentroActual.texto;
        } else if (tipo === "exploracion") {
            document.getElementById("spriteEncuentro").style.display = "none";
            document.getElementById("spriteEncuentro").innerHTML = "";
            document.getElementById("infoEncuentro").innerText = encuentroActual.texto;
        } else if (tipo === "ronda") {
            let infoElement = document.getElementById("infoEncuentro");
            infoElement.innerText = "";
            for (const texto of info) {

                if (texto === info[0]) {
                    infoElement.innerText = infoElement.innerText + texto;
                } else {
                    infoElement.innerText = infoElement.innerText + "\n\n" + texto;
                }

                await new Promise(resolve => setTimeout(resolve, 1500));
            }
        }

    } else if (encuentroActual.estado === "Explorado") {
        if (tipo === "evento") {
            document.getElementById("spriteEncuentro").style.display = "none";
            document.getElementById("spriteEncuentro").innerHTML = "";

            let infoElement = document.getElementById("infoEncuentro");
            infoElement.innerText = "";

            for (const texto of info) {

                if (texto === info[0]) {
                    infoElement.innerText = infoElement.innerText + texto;
                } else {
                    infoElement.innerText = infoElement.innerText + "\n\n" + texto;
                }

                await new Promise(resolve => setTimeout(resolve, 1500));
            }

        } else if (tipo === "exploracion") {
            document.getElementById("spriteEncuentro").style.display = "none";
            document.getElementById("spriteEncuentro").innerHTML = "";
            document.getElementById("infoEncuentro").innerText = encuentroActual.texto;
        }
    }
}

// ====================================
// funciones de los controles =========
// ====================================
let botonesInventario = document.querySelectorAll(".btnsInventario");
botonesInventario.forEach(function (boton) {
    boton.addEventListener("click", async function () {
        botonesInventario.forEach(function (btn) {
            btn.style.pointerEvents = "none";
            btn.style.opacity = "0.5";
        });

        let textoInfo = [];

        if (boton.innerText === "Anterior") {
            itemSeleccionado = itemSeleccionado - 1;
            if (itemSeleccionado < 0) {
                itemSeleccionado = 0;
            }
            updateDisplayInventario();

        } else if (boton.innerText === "Siguiente") {
            itemSeleccionado = itemSeleccionado + 1;
            if (itemSeleccionado >= jugador.inventario.items.length) {
                itemSeleccionado = jugador.inventario.items.length - 1;
            }
            updateDisplayInventario();

        } else if (boton.innerText === "Usar Item") {

            if (encuentroActual.tipo === "combate" && encuentroActual.estado === "No explorado") {
                await ronda(jugador, encuentroActual.enemigo, "usarInventario");
            } else {
                let itemUsado = seleccionarItemInventario(itemSeleccionado);

                if (itemUsado instanceof Arma) {
                    itemUsado.equiparArma(jugador);
                    textoInfo.push(`${jugador.nombre} equipa el arma: ${itemUsado.nombre}.`);

                } else if (itemUsado instanceof Armadura) {
                    itemUsado.equiparArmadura(jugador);
                    textoInfo.push(`${jugador.nombre} equipa la armadura: ${itemUsado.nombre}.`);

                } else if (itemUsado instanceof Item) {
                    if (itemUsado.tipo === "consumible") {
                        textoInfo.push(itemUsado.usar(jugador));
                        jugador.inventario.items.splice(itemSeleccionado, 1);
                        if (itemSeleccionado >= jugador.inventario.items.length) {
                            itemSeleccionado = jugador.inventario.items.length - 1;
                        }
                    } else if (itemUsado.tipo === "ofensivo") {
                        // implementar uso de items ofensivos mas tarde TO DO
                    }
                }
                updateDisplayJugador();
                updateDisplayInventario();
                await updateDisplayInfo("accionInventario", textoInfo);
            }

        } else if (boton.innerText === "Examinar Item") {
            let itemExaminado = seleccionarItemInventario(itemSeleccionado);
            textoInfo.push(`${itemExaminado.nombre}: ${itemExaminado.descripcion}`);
            await updateDisplayInfo("examinarObjeto", textoInfo);

        } else if (boton.innerText === "Cerrar Inventario") {
            if (encuentroActual.tipo === "combate" && encuentroActual.estado === "No explorado") {
                document.getElementById("fieldsetInventario").style.display = "none";
                document.getElementById("controlesInventario").style.display = "none";
                document.getElementById("fieldsetJugador").style.display = "grid";
                document.getElementById("fieldsetEnemigo").style.display = "grid";
                updateDisplayControles("combate");
            } else {
                await updateDisplayAll("exploracion");
            }
        }
        botonesInventario.forEach(function (btn) {
            btn.style.pointerEvents = "auto";
            btn.style.opacity = "1";
        });
    });
});

let botonesBasicos = document.querySelectorAll(".btnsBasicos");
botonesBasicos.forEach(function (boton) {
    boton.addEventListener("click", function () {
        if (boton.innerText === "Arriba") {
            moverJugador("arriba");

        } else if (boton.innerText === "Abajo") {
            moverJugador("abajo");

        } else if (boton.innerText === "Izquierda") {
            moverJugador("izquierda");

        } else if (boton.innerText === "Derecha") {
            moverJugador("derecha");

        } else if (boton.innerText === "Abrir Inventario") {
            updateDisplayAll("inventario");
            return;

        }

        if (encuentroActual.estado === "No explorado") {
            if (encuentroActual.tipo === "combate") {
                updateDisplayAll("combate");

            } else if (encuentroActual.tipo === "vacio") {
                updateDisplayAll("exploracion");
                encuentroActual.estado = "Explorado";

            } else if (encuentroActual.tipo === "evento") {
                updateDisplayAll("evento");

            }
        } else {
            updateDisplayAll("exploracion");

        }

        updateDisplayMapa();


    });
});

let botonesHabilidades = document.querySelectorAll(".btnsHabilidades");
botonesHabilidades.forEach(function (boton) {
    boton.addEventListener("click", async function () {
        botonesHabilidades.forEach(function (btn) {
            btn.style.pointerEvents = "none";
            btn.style.opacity = "0.5";
        });
        let textoInfo = [];

        if (boton.innerText === "Anterior") {
            habilidadSeleccionada = habilidadSeleccionada - 1;
            if (habilidadSeleccionada < 0) {
                habilidadSeleccionada = 0;
            }
            updateDisplayHabilidades();
        } else if (boton.innerText === "Siguiente") {
            habilidadSeleccionada = habilidadSeleccionada + 1;
            if (habilidadSeleccionada >= jugador.habilidades.length) {
                habilidadSeleccionada = jugador.habilidades.length - 1;
            }
            updateDisplayHabilidades();
        } else if (boton.innerText === "Examinar Habilidad") {
            let habilidadExaminada = seleccionarHabilidad(habilidadSeleccionada);
            textoInfo.push(`${habilidadExaminada.nombre}: ${habilidadExaminada.descripcion} (Costo de Magia: ${habilidadExaminada.costoMagia})`);
            await updateDisplayInfo("examinarHabilidad", textoInfo);

        } else if (boton.innerText === "Usar Habilidad") {
            if (encuentroActual.estado === "No explorado" && encuentroActual.tipo === "combate") {
                await ronda(jugador, encuentroActual.enemigo, "usarHabilidad");
            } else {
                // Algunas habilidades pueden usarse fuera de combate en el futuro TO DO
            }
        } else if (boton.innerText === "Cerrar Habilidades") {
            if (encuentroActual.tipo === "combate" && encuentroActual.estado === "No explorado") {
                document.getElementById("fieldsetHabilidades").style.display = "none";
                document.getElementById("controlesHabilidades").style.display = "none";
                document.getElementById("fieldsetJugador").style.display = "grid";
                document.getElementById("fieldsetEnemigo").style.display = "grid";
                updateDisplayControles("combate");
            } else {

            }
        }

        botonesHabilidades.forEach(function (btn) {
            btn.style.pointerEvents = "auto";
            btn.style.opacity = "1";
        });
    });
});

let botonesCombate = document.querySelectorAll(".btnsCombate");
botonesCombate.forEach(function (boton) {
    boton.addEventListener("click", async function () {
        botonesCombate.forEach(function (btn) {
            btn.style.pointerEvents = "none";
            btn.style.opacity = "0.5";
        });

        if (boton.innerText === "Atacar") {
            await ronda(jugador, encuentroActual.enemigo, "atacar");

        } else if (boton.innerText === "Habilidades") {
            await updateDisplayAll("habilidades");

        } else if (boton.innerText === "Inventario") {
            await updateDisplayAll("inventario");

        } else if (boton.innerText === "Huir") {
            let exitoHuir = Math.random() < 0.5;

            if (exitoHuir) {
                posicionJugador.x = posicionAnterior.x;
                posicionJugador.y = posicionAnterior.y;
                encuentroActual = mapa[posicionJugador.y][posicionJugador.x];
                updateDisplayMapa();
                await updateDisplayAll("exploracion");
                await updateDisplayInfo("ronda", ["Has logrado huir del combate exitosamente."]);
            } else {
                await updateDisplayInfo("ronda", ["Intentas huir, pero fallas y el enemigo te bloquea el camino."]);
                await ronda(jugador, encuentroActual.enemigo, "falloHuir");
            }
        }

        botonesCombate.forEach(function (btn) {
            btn.style.pointerEvents = "auto";
            btn.style.opacity = "1";
        });
    });
});

let botonesEvento = document.querySelectorAll(".btnsEvento");
botonesEvento.forEach(function (boton) {
    boton.addEventListener("click", async function () {
        botonesEvento.forEach(function (btn) {
            btn.style.pointerEvents = "none";
            btn.style.opacity = "0.5";
        });

        if (boton.innerText === "Atacar") {
            let resultadoEvento = encuentroActual.funcionEvento(jugador, encuentroActual.enemigo, "atacar");
            if (resultadoEvento.resultado === "combate") {
                await updateDisplayInfo("ronda", resultadoEvento.textos);
                await updateDisplayAll("combate");
            }

        } else if (boton.innerText === "Investigar") {
            let resultadoEvento = encuentroActual.funcionEvento(jugador, encuentroActual.enemigo, "investigar");
            if (resultadoEvento.resultado === "pasivo") {
                await updateDisplayInfo("evento", resultadoEvento.textos);
                await updateDisplayAll("exploracion");
            } else if (resultadoEvento.resultado === "combate") {
                // convertir encuentro en combate en caso de investigacion MAYBE LATER
            }

        } else if (boton.innerText === "Ignorar") {
            let resultadoEvento = encuentroActual.funcionEvento(jugador, encuentroActual.enemigo, "ignorar");
            if (resultadoEvento.resultado === "pasivo") {
                await updateDisplayInfo("evento", resultadoEvento.textos);
                await updateDisplayAll("exploracion");
            } else if (resultadoEvento.resultado === "combate") {
                // convertir encuentro en combate en caso de ignorar MAYBE LATER

            }
        }

        botonesEvento.forEach(function (btn) {
            btn.style.pointerEvents = "auto";
            btn.style.opacity = "1";
        });
    });
});

// ====================================
// ==== funciones que no sabia donde mrd meterlas
// ====================================
function moverJugador(direccion) {
    posicionAnterior = { x: posicionJugador.x, y: posicionJugador.y };

    if (direccion === "arriba" && posicionJugador.y > 0) {
        posicionJugador.y = posicionJugador.y - 1;
    } else if (direccion === "abajo" && posicionJugador.y < mapa.length - 1) {
        posicionJugador.y = posicionJugador.y + 1;
    } else if (direccion === "izquierda" && posicionJugador.x > 0) {
        posicionJugador.x = posicionJugador.x - 1;
    } else if (direccion === "derecha" && posicionJugador.x < mapa[0].length - 1) {
        posicionJugador.x = posicionJugador.x + 1;
    } else {
        console.log("Movimiento inválido.");
    }

    encuentroActual = mapa[posicionJugador.y][posicionJugador.x];

    if (encuentroActual.tipo === "colision") {
        console.log("No puedes moverte en esa dirección.");
        posicionJugador.x = posicionAnterior.x;
        posicionJugador.y = posicionAnterior.y;
        encuentroActual = mapa[posicionJugador.y][posicionJugador.x];
    }
}

function seleccionarItemInventario(index) {
    return jugador.inventario.items[index];
}

function seleccionarHabilidad(index) {
    return jugador.habilidades[index];
}

async function finalizarCombate() {
    encuentroActual.estado = "Explorado";
    encuentroActual.texto = "El enemigo de esta ubicación ha sido derrotado.";
    jugador.modificadoresEstado = [];
    await updateDisplayAll("exploracion");
}

function gameOver() {
    document.getElementById("menu").style.display = "flex";
    document.getElementById("textoMenu").innerText = "Has sido derrotado. Fin del juego. vas a intentar de nuevo?";
}

async function ronda(entidadJugador, entidadEnemigo, accionJugador) {
    textosRonda = [];

    async function accionEnemigo() {
        // ==== Turno del enemigo ==== //
        // 1 ataque basico
        // 2 usar habilidad
        // 3 usar objeto
        let accionEnemigo = Math.floor(Math.random() * 3) + 1;


        if (accionEnemigo === 1) {
            textosRonda.push(await entidadEnemigo.atacar(entidadJugador));

        } else if (accionEnemigo === 2) {
            if (entidadEnemigo.habilidades.length > 0) {
                let habilidadAleatoriaIndex = Math.floor(Math.random() * entidadEnemigo.habilidades.length);
                let habilidadElegida = entidadEnemigo.habilidades[habilidadAleatoriaIndex];

                if (entidadEnemigo.magiaActual >= habilidadElegida.costoMagia) {
                    if (habilidadElegida.tipo === "ofensiva") {
                        entidadEnemigo.magiaActual = entidadEnemigo.magiaActual - habilidadElegida.costoMagia;
                        let textoHabilidad = habilidadElegida.usar(entidadEnemigo, entidadJugador);
                        textosRonda = textosRonda.concat(textoHabilidad);

                    } else if (habilidadElegida.tipo === "defensiva") {
                        // implementar habilidades defensivas mas tarde TO DO
                    }

                } else {
                    textosRonda.push(`${entidadEnemigo.nombre} intenta usar ${habilidadElegida.nombre}, pero no tiene suficiente energia. Pasa el turno.`);
                }
            }
        } else if (accionEnemigo === 3) {
            // seleccionar index aleatorio del inventario
            if (entidadEnemigo.inventario.items.length === 0) {
                textosRonda.push(await entidadEnemigo.atacar(entidadJugador));

            } else {
                let indexItemAleatorio = Math.floor(Math.random() * entidadEnemigo.inventario.items.length);
                let itemUsado = entidadEnemigo.inventario.items[indexItemAleatorio];

                if (itemUsado instanceof Item) {
                    if (itemUsado.tipo === "consumible") {
                        textosRonda.push(itemUsado.usar(entidadEnemigo));
                        entidadEnemigo.inventario.items.splice(indexItemAleatorio, 1);
                    } else if (itemUsado.tipo === "ofensivo") {
                        // implementar uso de items ofensivos mas tarde TO DO
                    } else {
                        textosRonda.push(`${entidadEnemigo.nombre} rebusca en su inventario pero no encuentra nada util. Pasa el turno.`);
                    }
                }
            }
        }

    }

    async function jugadorMuerto(index) {
        if (entidadJugador.saludActual <= 0) {
            textosRonda.push(`${entidadJugador.nombre} ha sido derrotado. Fin del juego.`);
            await updateDisplayInfo("ronda", textosRonda);
            updateDisplayEnemigo();
            updateDisplayJugador();
            gameOver();
            return true;
        }
    }

    async function enemigoMuerto() {
        if (entidadEnemigo.saludActual <= 0) {
            textosRonda.push(`${entidadEnemigo.nombre} ha sido derrotado.`);
            calcularNivel();
            await updateDisplayInfo("ronda", textosRonda);
            updateDisplayEnemigo();
            updateDisplayJugador();
            await finalizarCombate();

            return true;
        }
    }

    function calcularNivel() {
        textosRonda.push(`${entidadJugador.nombre} gana ${entidadEnemigo.experienciaRecompensa} puntos de experiencia.`);
        entidadJugador.experiencia = entidadJugador.experiencia + entidadEnemigo.experienciaRecompensa;

        if (entidadJugador.experiencia >= entidadJugador.experienciaSiguienteNivel) {
            entidadJugador.nivel = entidadJugador.nivel + 1;
            entidadJugador.experiencia = entidadJugador.experiencia - entidadJugador.experienciaSiguienteNivel;
            entidadJugador.experienciaSiguienteNivel = Math.floor(entidadJugador.experienciaSiguienteNivel * 1.3);

            entidadJugador.saludMaxima = entidadJugador.saludMaxima + 10;
            entidadJugador.magiaMaxima = entidadJugador.magiaMaxima + 5;
            entidadJugador.fuerza = entidadJugador.fuerza + 2;
            entidadJugador.inteligencia = entidadJugador.inteligencia + 2;
            entidadJugador.resistencia = entidadJugador.resistencia + 2;

            entidadJugador.saludActual = entidadJugador.saludMaxima;
            entidadJugador.magiaActual = entidadJugador.magiaMaxima;

            textosRonda.push(`${entidadJugador.nombre} ha subido al nivel ${entidadJugador.nivel}!`);
            textosRonda.push(`Salud, Magia, Fuerza, Inteligencia y Resistencia han aumentado.`);
        }
    }

    if (accionJugador === "atacar") {

        // ==== Turno del jugador ====
        textosRonda.push(await entidadJugador.atacar(entidadEnemigo));
        await entidadEnemigo.comprobarModificadoresEstado(textosRonda);

        if (await enemigoMuerto()) {
            return;
        }

        // ==== Turno del enemigo ==== //
        await accionEnemigo();
        await entidadJugador.comprobarModificadoresEstado(textosRonda);

        if (await jugadorMuerto()) {
            return;
        }

        // ==== updates de los display ====
        await updateDisplayInfo("ronda", textosRonda);
        updateDisplayEnemigo();
        updateDisplayJugador();

    } else if (accionJugador === "usarHabilidad") {
        // ==== Turno del jugador ====
        let habilidadElegida = seleccionarHabilidad(habilidadSeleccionada);

        if (entidadJugador.magiaActual >= habilidadElegida.costoMagia) {
            if (habilidadElegida.tipo === "defensiva") {
                // implementar habilidades defensivas mas tarde TO DO

            } else if (habilidadElegida.tipo === "ofensiva") {
                entidadJugador.magiaActual = entidadJugador.magiaActual - habilidadElegida.costoMagia;
                let textoHabilidad = await habilidadElegida.usar(entidadJugador, entidadEnemigo);
                textosRonda = textosRonda.concat(textoHabilidad);
            }
        } else {
            textosRonda.push(`${entidadJugador.nombre} intenta usar ${habilidadElegida.nombre}, pero no tiene suficiente energia. Pasa el turno.`);

        }
        await entidadEnemigo.comprobarModificadoresEstado(textosRonda);

        if (await enemigoMuerto()) {
            return;
        }


        // ==== Turno del enemigo ==== //
        await accionEnemigo();
        await entidadJugador.comprobarModificadoresEstado(textosRonda);

        if (await jugadorMuerto()) {
            return;
        }

        // ==== updates de los display ====
        await updateDisplayInfo("ronda", textosRonda);
        updateDisplayEnemigo();
        updateDisplayJugador();

    } else if (accionJugador === "usarInventario") {
        // ==== Turno del jugador ====
        let itemUsado = await seleccionarItemInventario(itemSeleccionado);

        if (itemUsado instanceof Arma) {
            itemUsado.equiparArma(jugador);
            textosRonda.push(`${jugador.nombre} equipa el arma: ${itemUsado.nombre}.`);

        } else if (itemUsado instanceof Armadura) {
            itemUsado.equiparArmadura(jugador);
            textosRonda.push(`${jugador.nombre} equipa la armadura: ${itemUsado.nombre}.`);

        } else if (itemUsado instanceof Item) {
            if (itemUsado.tipo === "consumible") {
                textosRonda.push(await itemUsado.usar(jugador));
                jugador.inventario.items.splice(itemSeleccionado, 1);
                if (itemSeleccionado >= jugador.inventario.items.length) {
                    itemSeleccionado = jugador.inventario.items.length - 1;

                }
            } else if (itemUsado.tipo === "ofensivo") {
                // implementar uso de items ofensivos mas tarde TO DO

            }
        }
        await entidadEnemigo.comprobarModificadoresEstado(textosRonda);
        if (await enemigoMuerto()) {
            return;
        }

        // ==== Turno del enemigo ==== //
        await accionEnemigo();
        await entidadJugador.comprobarModificadoresEstado(textosRonda);

        if (await jugadorMuerto()) {
            return;
        }

        // ==== updates de los display ====
        await updateDisplayInfo("ronda", textosRonda);
        updateDisplayEnemigo();
        updateDisplayJugador();
        updateDisplayInventario();

    } else if (accionJugador === "falloHuir") {
        // ==== Turno del enemigo ==== //
        await accionEnemigo();
        await entidadJugador.comprobarModificadoresEstado(textosRonda);

        if (await jugadorMuerto()) {
            return;
        }

        // ==== updates de los display ====
        await updateDisplayInfo("ronda", textosRonda);
        updateDisplayEnemigo();
        updateDisplayJugador();
    }
}

// ====================================
// Variables ==========================
// ====================================
let mapa = [];
let jugador;
let posicionAnterior = { x: 0, y: 0 };
let posicionJugador = { x: 0, y: 0 };
let encuentroActual;
let itemSeleccionado = 0;
let habilidadSeleccionada = 0;

function reiniciarJuego() {
    mapa = [
        [encuentroPasillo1, crearEncPasillo(), crearEncPasillo(), crearEncPasillo(), crearEncPasillo(), crearEncNadie(), crearEncNadie()],
        [encuentroColision, encuentroColision, crearEncPasillo(), encuentroColision, encuentroColision, crearEncNadie(), crearEncuentroGoblin()],
        [encuentroColision, encuentroColision, crearEncPasillo(), encuentroColision, encuentroColision, encuentroColision, encuentroColision],
        [crearEncNadie(), crearEncNadie(), crearEncPasillo(), crearEncPasillo(), crearEncPasillo(), crearEncPasillo(), crearEncPasillo()],
        [crearEncuentroImp(), crearEncNadie(), encuentroColision, encuentroColision, encuentroColision, encuentroColision, crearEncPasillo()],
        [encuentroColision, encuentroColision, encuentroColision, crearEncuentroGoblin(), crearEncNadie(), encuentroColision, crearEncPasillo()],
        [crearEncDriade(), crearEncPasillo(), crearEncPasillo(), crearEncNadie(), crearEncNadie(), crearEncPasillo(), crearEncPasillo()],

    ];



    let nombreJugador = document.getElementById("nombreJugadorInput").value;
    let claseJugador = document.getElementById("claseJugadorSelect").value;

    let habilidadesJugador;
    let int;
    let str;
    let magiaActual;
    let magiaMaxima;
    let inventarioJugador = new Inventario();
    let arma;
    let armadura;
    let spriteUrl;



    if (claseJugador === "guerrero") {
        habilidadesJugador = [potentStrike, golpeEscudo];
        str = 5;
        int = 2;
        magiaMaxima = 30;
        magiaActual = 30;
        arma = espadaBasica;
        armadura = armaduraCuero;
        inventarioJugador.agregarItem(crearPocionVidaPequena());
        inventarioJugador.agregarItem(crearPocionVidaPequena());
        inventarioJugador.agregarItem(crearPocionVidaPequena());
        inventarioJugador.agregarItem(armaduraCuero);
        inventarioJugador.agregarItem(espadaBasica);
        spriteUrl = "sprites/warrior.svg";

    } else if (claseJugador === "mago") {
        habilidadesJugador = [fireball, arcaneMissiles];
        int = 5;
        str = 2;
        magiaMaxima = 70;
        magiaActual = 70;
        arma = bastonAntiguo;
        armadura = togaBasica;
        inventarioJugador.agregarItem(crearPocionVidaPequena());
        inventarioJugador.agregarItem(togaBasica);
        inventarioJugador.agregarItem(bastonAntiguo);
        spriteUrl = "sprites/wizard.svg";

    }


    jugador = new Jugador({
        nombre: nombreJugador,
        nivel: 1,
        saludActual: 100,
        saludMaxima: 100,
        magiaActual: magiaActual,
        magiaMaxima: magiaMaxima,
        fuerza: str,
        inteligencia: int,
        resistencia: 5,
        inventario: inventarioJugador,
        habilidades: habilidadesJugador,
        arma: arma,
        armadura: armadura,
        experiencia: 0,
        experienciaSiguienteNivel: 100,
        spriteUrl: spriteUrl,
        modificadoresEstado: []
    });

    // ==== variables para cositas ====
    posicionAnterior = { x: 0, y: 0 };
    posicionJugador = { x: 0, y: 0 };
    encuentroActual = mapa[posicionJugador.y][posicionJugador.x];
    itemSeleccionado = 0;
    habilidadSeleccionada = 0;
}


let menu = document.getElementById("menu");
let botonJugar = document.getElementById("botonJugar");

botonJugar.addEventListener("click", function () {
    menu.style.display = "none";
    reiniciarJuego();
    updateDisplayMapa();
    updateDisplayAll("exploracion");
});

