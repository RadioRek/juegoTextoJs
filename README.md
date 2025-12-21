## Super Juego de Aventuras (Texto + Sprite)

Juego de aventuras por turnos hecho en JavaScript puro, que mezcla exploración tipo “dungeon crawler” con encuentros de combate, eventos narrativos y gestión de inventario/habilidades.

El objetivo es avanzar por el mapa, resolver encuentros (combate, eventos o casillas vacías), mejorar al personaje y sobrevivir el mayor tiempo posible.

<img src="sprites/goblin.svg" alt="Goblin" width="80" />

---

## Cómo ejecutar el juego

1. Clona o descarga este repositorio.
2. Abre el archivo `game.html` en un navegador moderno (Chrome, Firefox, Edge, etc.).
	 - No necesitas servidor ni dependencias externas; es 100 % HTML + CSS + JS.
3. Verás un menú inicial donde puedes:
	 - Escribir el nombre del jugador.
	 - Elegir una clase: **Guerrero** o **Mago**.
	 - Hacer clic en **¡Jugar!**.

---

## Tutorial paso a paso

### 1. Pantalla inicial

En el menú (`div#menu` en `game.html`) defines:

- **Nombre del jugador**: campo de texto.
- **Clase**: selector con opciones `Guerrero` y `Mago`.
- **Botón “¡Jugar!”**: dispara la función `reiniciarJuego()` en `game.js`, que:
	- Genera el **mapa** (`mapa`), compuesto por instancias de `Encuentro`.
	- Crea al **Jugador** (`jugador`) con estadísticas e inventario inicial según la clase.
	- Posiciona al jugador en la casilla inicial `(0,0)`.
	- Actualiza los paneles de información y el mapa visual.

### 2. Interfaz principal

La interfaz está compuesta por varios `fieldset` en `game.html`:

- **Jugador** (`#fieldsetJugador`): muestra estadísticas principales del jugador.
- **Mapa** (`#fieldsetMapa`): grilla de celdas generada en `updateDisplayMapa()`.
- **Enemigo** (`#fieldsetEnemigo`): se muestra en combate.
- **Inventario** (`#fieldsetInventario`): lista de objetos del jugador.
- **Habilidades** (`#fieldsetHabilidades`): lista de habilidades del jugador.
- **Información / Encuentro** (`#fieldsetEncuentro`): texto descriptivo y sprite del encuentro actual.
- **Controles** (`#fieldsetControles`): botones que cambian según el estado del jugador.

El estado de la interfaz se maneja con `updateDisplayAll(estadoJugador)` en `game.js`, que muestra/oculta secciones según el modo actual: `exploracion`, `inventario`, `combate`, `evento`, `habilidades`.

### 3. Controles básicos (Exploración)

En modo **exploración** (`estadoJugador === "exploracion"`):

- **Arriba / Abajo / Izquierda / Derecha**
	- Llaman a `moverJugador(direccion)`.
	- Mueven al jugador por la matriz `mapa`, siempre que no choque con una casilla de tipo `colision`.
	- Al terminar el movimiento, se actualiza `encuentroActual` y se refrescan mapa e información.

- **Abrir Inventario**
	- Llama a `updateDisplayAll("inventario")`.
	- Cambia el estado visual a gestión de inventario.

Dependiendo del tipo de `encuentroActual`:

- `tipo === "combate"`: entra en modo combate.
- `tipo === "evento"`: entra en modo evento (botones Investigar / Atacar / Ignorar).
- `tipo === "vacio"`: solo muestra texto descriptivo y marca la casilla como `Explorado`.

![Explorar](imgs/explorar.png)


### 4. Inventario

El inventario se representa mediante la clase `Inventario` y sus `items` son instancias de `Item`, `Arma` o `Armadura`.

En el modo **inventario**:

- `Anterior` / `Siguiente`
	- Cambian el índice `itemSeleccionado`.
	- `updateDisplayInventario()` resalta el ítem actual con la clase CSS `itemSeleccionado`.

- `Examinar Item`
	- Obtiene el ítem actual con `seleccionarItemInventario(index)`.
	- Muestra nombre y descripción mediante `updateDisplayInfo("examinarObjeto", textos)`.

- `Usar Item`
	- Si estás en combate, delega a la función genérica de ronda: `ronda(jugador, encuentroActual.enemigo, "usarInventario")`.
	- Fuera de combate:
		- **Arma (Arma)**: llama a `item.equiparArma(jugador)` (ajusta fuerza/inteligencia según tipo de daño).
		- **Armadura (Armadura)**: llama a `item.equiparArmadura(jugador)` (modifica resistencia).
		- **Consumible (Item.tipo === "consumible")**: ejecuta `item.usar(jugador)` (ej. pociones, comida), y lo elimina del inventario.

- `Cerrar Inventario`
	- Vuelve a exploración o combate, según el contexto actual.

### 5. Habilidades

Las habilidades son instancias de la clase `Habilidad`. Cada una define:

- `nombre`, `descripcion`, `costoMagia`, `tipo` (ofensiva/defensiva) y una función `usar`.

En el modo **habilidades**:

- `Anterior` / `Siguiente`: cambian `habilidadSeleccionada` y refrescan con `updateDisplayHabilidades()`.
- `Examinar Habilidad`: muestra detalles (nombre, descripción, coste de magia).
- `Usar Habilidad` (en combate):
	- Llama a `ronda(jugador, encuentroActual.enemigo, "usarHabilidad")`.
	- La ronda descuenta magia, ejecuta la función `usar` de la habilidad y aplica efectos.
- `Cerrar Habilidades`: vuelve al panel de combate.

Ejemplos de habilidades en `game.js`:

- `potentStrike`, `golpeEscudo` (guerrero).
- `fireball`, `arcaneMissiles` (mago).
- `punzadaPerversa`, `magiaFeérica`, etc. (habilidades de enemigos).

<img src="sprites/imp.svg" alt="Imp" width="80" />


### 6. Combate por turnos

El combate se maneja con la función central `ronda(entidadJugador, entidadEnemigo, accionJugador)`:

1. **Turno del jugador** (según `accionJugador`):
	 - `"atacar"`: usa `entidadJugador.atacar(entidadEnemigo)`.
	 - `"usarHabilidad"`: ejecuta la habilidad seleccionada si hay magia suficiente.
	 - `"usarInventario"`: usa armas, armaduras o consumibles (curación, etc.).

2. Se aplican los **modificadores de estado** del enemigo con `entidadEnemigo.comprobarModificadoresEstado(textosRonda)`.

3. Se comprueba si el enemigo ha muerto:
	 - Si muere, se otorga experiencia (`calcularNivel()`), puede subir de nivel el jugador y termina el combate (`finalizarCombate()`).

4. **Turno del enemigo** (si sigue vivo):
	 - Elige aleatoriamente entre: ataque básico, usar habilidad ofensiva, usar objeto de inventario.
	 - Aplica sus modificadores de estado al jugador.

5. Se comprueba si el jugador ha muerto:
	 - En ese caso, se muestra mensaje de fin de juego (`gameOver()`) y reaparece el menú.

6. Finalmente se actualizan:
	 - Textos de la ronda con `updateDisplayInfo("ronda", textosRonda)`.
	 - Paneles de jugador y enemigo (`updateDisplayJugador()`, `updateDisplayEnemigo()`).

El botón **Huir** en los controles de combate intenta escapar con probabilidad 50 %. Si falla, el enemigo realiza un turno gratuito.

![combate](imgs/combate1.png)

### 7. Eventos narrativos

Además de combate directo, existen **eventos narrativos**, por ejemplo el encuentro con la **Driade** (`crearEncDriade()`):

- `Encuentro.tipo === "evento"`.
- `funcionEvento(entidad, enemigo, accion)` define la lógica según la elección:
	- `"atacar"`: convierte el evento en combate.
	- `"investigar"`: concede bonificaciones (+5 fuerza, +5 inteligencia) y marca la casilla como explorada.
	- `"ignorar"`: simplemente cierras el evento y marcas la casilla como explorada.

Estas decisiones generan texto narrativo que se muestra progresivamente con `updateDisplayInfo("evento" | "ronda", textos)`.

---

## Mecánicas principales

- **Exploración tipo grid**: el jugador se mueve por una matriz `mapa` de encuentros (`Encuentro`).
- **Encuentros**: cada celda puede ser:
	- `combate` (enemigo presente).
	- `evento` (escena interactiva con decisiones).
	- `vacio` (descripción ambiental).
	- `colision` (muro/barrera, no se puede entrar).
- **Combate por turnos**: jugador y enemigo se alternan, con ataques básicos, habilidades y objetos.
- **Sistema de estados**: efectos persistentes como veneno o debuffs de defensa (`efectoEstado`).
- **Progresión de personaje**: experiencia, subida de nivel, aumento de estadísticas y equipo.

---

![combate](imgs/combate2.png)

## Cómo extender el juego

Esta sección describe cómo crear **nuevos encuentros, entidades, objetos y habilidades** siguiendo la estructura actual.

### 1. Crear nuevos objetos (items, armas, armaduras)

Clases relevantes en `game.js`:

- `class Item { nombre, descripcion, usar, tipo }`
- `class Arma extends Item { modificadorDaño, tipoDaño }`
- `class Armadura extends Item { modificadorDefensa }`

#### Ejemplo: nuevo consumible

```js
let pocionManaPequena = new Item({
	nombre: "Poción de Maná Pequeña",
	descripcion: "Restaura 20 puntos de magia.",
	tipo: "consumible",
	usar: function (entidad) {
		let manaRestaurado = 20;
		entidad.magiaActual += manaRestaurado;
		if (entidad.magiaActual > entidad.magiaMaxima) {
			entidad.magiaActual = entidad.magiaMaxima;
		}
		return `${entidad.nombre} usa una Poción de Maná Pequeña y restaura ${manaRestaurado} puntos de magia.`;
	}
});
```

Para equipar un arma/armadura nueva basta con instanciar `Arma` o `Armadura` y usar sus métodos `equiparArma(entidad)` / `equiparArmadura(entidad)`.

### 2. Crear nuevas habilidades

```

```js
let golpeSagrado = new Habilidad({
	nombre: "Golpe Sagrado",
	descripcion: "Ataque de luz que inflige daño extra a enemigos oscuros.",
	costoMagia: 12,
	usar: function (entidad1, entidad2) {
		let danio = Math.floor((entidad1.inteligencia * 1.6) - entidad2.resistencia);
		if (danio < 0) danio = 0;
		entidad2.saludActual -= danio;
		return [`${entidad1.nombre} usa Golpe Sagrado en ${entidad2.nombre}, causando ${danio} puntos de daño.`];
	},
	tipo: "ofensiva"
});
```

Luego puedes:

- Añadirla al jugador (en `reiniciarJuego()`, al crear al guerrero/mago u otra clase futura).
- Añadirla a un enemigo concreto (por ejemplo, a un nuevo jefe).

### 3. Crear nuevos efectos de estado

Los efectos de estado usan la clase `efectoEstado` y se almacenan en `modificadoresEstado` de cada `Entidad`.

Estructura:

- `nombre`, `descripcion`.
- `duracionActual`: turnos restantes.
- `tipo`: `"singular"` (se aplica una vez) o `"repetible"` (se aplica cada turno).
- `aplicado`: si ya se aplicó el efecto único.
- `funcionAplicar(entidad)`: modifica estadísticas o vida cada turno.
- `funcionRemover(entidad)`: limpia el efecto al expirar.

Ejemplo simple (sangrado):

```js
let sangrado = new efectoEstado({
	nombre: "Sangrado",
	descripcion: "Pierdes vida cada turno.",
	duracionActual: 3,
	tipo: "repetible",
	aplicado: true,
	funcionAplicar: function (entidad) {
		let danio = 5;
		entidad.saludActual -= danio;
		return `${entidad.nombre} pierde ${danio} puntos de salud por sangrado.`;
	},
	funcionRemover: function (entidad) {
		this.duracionActual = 3;
		return `${entidad.nombre} deja de sangrar.`;
	}
});
```

Para usarlo, una habilidad o ataque puede añadirlo a `entidad.modificadoresEstado`.

### 4. Crear nuevos enemigos (Entidades)

Los enemigos utilizan la clase `Enemigo`, que extiende `Entidad`.

Ejemplo base (ver `crearGoblin()`, `crearImp()`, `crearDriade()`):

```js
function crearEsqueleto() {
	let esqueleto = new Enemigo({
		nombre: "Esqueleto",
		nivel: 2,
		saludActual: 35,
		saludMaxima: 35,
		magiaActual: 0,
		magiaMaxima: 0,
		fuerza: 7,
		inteligencia: 2,
		resistencia: 4,
		inventario: new Inventario(),
		habilidades: [],
		arma: espadaBasica,      // reutilizas armas existentes o creas nuevas
		armadura: haraposSucios,
		experienciaRecompensa: 30,
		spriteUrl: "sprites/skeleton.svg",
		modificadoresEstado: []
	});

	return esqueleto;
}
```

### 5. Crear nuevos encuentros

La clase `Encuentro` encapsula lo que hay en una casilla del mapa:

- `enemigo`: puede ser una instancia de `Enemigo` o `null`.
- `texto`: descripción a mostrar.
- `estado`: `"No explorado"` o `"Explorado"`.
- `tipo`: `"combate"`, `"evento"`, `"vacio"` o `"colision"`.
- `funcionEvento`: función opcional para encuentros de tipo `evento`.

#### Ejemplo: encuentro de combate simple

```js
function crearEncuentroEsqueleto() {
	return new Encuentro({
		enemigo: crearEsqueleto(),
		texto: "Un esqueleto se levanta de entre los huesos rotos.",
		estado: "No explorado",
		tipo: "combate",
		funcionEvento: null
	});
}
```

![encuentro](imgs/encuentro.png)


#### Ejemplo: encuentro de evento simple

```js
function crearEncuentroCofre() {
	return new Encuentro({
		enemigo: null,
		texto: "Encuentras un viejo cofre polvoriento.",
		estado: "No explorado",
		tipo: "evento",
		funcionEvento: function (jugador, enemigo, accion) {
			if (accion === "investigar") {
				let pocion = crearPocionVidaPequena();
				jugador.inventario.agregarItem(pocion);
				this.estado = "Explorado";
				this.texto = "El cofre está vacío.";
				return {
					resultado: "pasivo",
					textos: [
						"Abres el cofre con cuidado.",
						"Dentro encuentras una pequeña poción de vida.",
						"Guardas la poción en tu inventario."
					]
				};
			} else if (accion === "ignorar") {
				this.estado = "Explorado";
				this.texto = "Has dejado el cofre atrás.";
				return {
					resultado: "pasivo",
					textos: ["Decides no arriesgarte y dejas el cofre cerrado."]
				};
			}
		}
	});
}
```

### 6. Modificar el mapa

El mapa es una matriz bidimensional de encuentros (`mapa`), inicializada en `reiniciarJuego()`:

```js
mapa = [
	[encuentroPasillo1, crearEncPasillo(), ..., crearEncNadie()],
	[encuentroColision, encuentroColision, crearEncPasillo(), ...],
	...
];
``;

Para añadir tus nuevos encuentros:

1. Define las funciones `crearEncuentroLoQueSea()` arriba.
2. Colócalas en la matriz `mapa` donde quieras que aparezcan.
3. Opcionalmente, agrega nuevos sprites en la carpeta `sprites/` y ajusta `spriteUrl` de cada entidad.

---

## Conocimientos de programación avanzados usados

Este proyecto no solo es un juego, también es un ejemplo de varios conceptos de programación intermedios/avanzados aplicados en JavaScript:

- **Programación orientada a objetos (POO) con ES6**
	- Uso de `class`, `extends` y `super` para modelar jerarquías (`Entidad`, `Jugador`, `Enemigo`, `Item`, `Arma`, `Armadura`, `Habilidad`, `efectoEstado`, `Encuentro`).
	- Composición de objetos: el jugador y los enemigos contienen inventarios, habilidades, equipo y modificadores de estado.

- **Diseño basado en entidades y datos**
	- Separación clara entre datos (propiedades) y comportamiento (métodos).
	- Entidades configuradas a partir de objetos literales, facilitando la creación de nuevos tipos sin cambiar la lógica del motor de juego.

- **Máquina de estados implícita**
	- El juego cambia de modo entre `exploracion`, `combate`, `inventario`, `evento`, `habilidades`.
	- `updateDisplayAll()` y `updateDisplayControles()` funcionan como una mini máquina de estados que actualiza la UI según el estado actual del jugador.

- **Manejo de efectos de estado (buffs/debuffs) con listas dinámicas**
	- Cada entidad mantiene una lista de `modificadoresEstado`.
	- `comprobarModificadoresEstado()` recorre la lista al revés, aplica efectos, decrementa duración y elimina aquellos expirados (patrón clásico para modificar colecciones mientras se iteran).

- **Programación asíncrona con `async/await`**
	- `updateDisplayInfo()` y `ronda()` son funciones `async` que usan `await` y `setTimeout` envuelto en `Promise` para crear pausas entre líneas de texto, simulando flujo narrativo por turnos.

- **Separación de lógica y presentación**
	- La lógica de juego está concentrada en `game.js`, mientras que `game.html` y `game.css` se encargan de la estructura y el estilo.
	- La comunicación entre lógica y UI se hace a través de actualizaciones explícitas (`updateDisplayJugador`, `updateDisplayMapa`, etc.).

- **Uso de funciones puras para fábrica de entidades**
	- Funciones como `crearGoblin()`, `crearImp()`, `crearDriade()`, `crearEncuentroGoblin()` actúan como **factories** que encapsulan la creación de entidades y encuentros.

En conjunto, el proyecto sirve como un buen ejemplo de cómo organizar un pequeño “motor” de juego por turnos con JavaScript puro, manteniendo la lógica extensible y relativamente desacoplada de la interfaz.

---

## Agradecimientos

- Iconos/sprites obtenidos de The Noun Project:
	- "Imp" y "Goblin" creados por parkjisun.
	- Otros elementos creados por Hafiz Nur Lutfianto.