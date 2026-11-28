# Atrapa las Estrellas

**Game Design Document · Desarrollo de Juegos · Escuela Politécnica Nacional**  
**Entrega individual · Christian Geovanny Puchaicela Curipoma · 25 de noviembre de 2026**

## 1. Portada y ficha técnica

**Elevator pitch**  
Cruza cinco archipiélagos suspendidos bajo el cielo para encender sus faros. Cada estrella te acerca a la salida, pero desviarte por las más difíciles mejora tu récord.
Una pegatina azul y tres vidas tendrán que bastar para dominar resortes, cristales y vigías.

| Campo | Decisión de diseño |
| --- | --- |
| Género y modalidad | Plataformas arcade 2D de pantalla fija, para una persona. |
| Plataforma | Navegador web en computadora o dispositivo táctil. Pantalla horizontal de referencia de 960 × 540 píxeles. |
| Público objetivo propuesto | Desde los 8 años. Jugadores ocasionales que disfrutan aprender un recorrido corto, mejorar sus saltos y superar su marca personal. |
| Dirección visual | Pegatinas de bordes blancos, formas redondeadas sobre islas de piedra y cielos estrellados. |
| Autor y rol | Christian Geovanny Puchaicela Curipoma, responsable del diseño documentado, la especificación de reglas y la delimitación del prototipo en esta entrega. |
| Objetivo de partida | Entrar en los cinco faros. Cada uno exige entre cinco y siete de las ocho estrellas de su mapa. |

## 2. Pilares de diseño y experiencia

| Pilar | Mecánica que lo sostiene | Dinámica que genera | Emoción buscada |
| --- | --- | --- | --- |
| **El recorrido lo decide el jugador.** | Cada faro exige una cuota inferior a ocho estrellas. | Elegir entre una salida temprana y una plataforma adicional para sumar puntos. | Autonomía y curiosidad. |
| **El salto comunica el material.** | La piedra sostiene, el resorte impulsa y el cristal se quiebra con aviso. | Leer la silueta antes de aterrizar y preparar el siguiente salto. | Satisfacción al dominar una secuencia. |
| **El peligro se puede anticipar.** | Los vigías patrullan tramos acotados y los abismos son visibles en pantalla. | Observar la trayectoria desde un apoyo seguro o saltar cuando se abre un hueco. | Tensión breve y alivio al aterrizar. |

## 3. Bucle principal y mecánicas

```mermaid
flowchart TD
    A["Elegir una estrella y observar la patrulla"] --> B["Correr, saltar y ajustar el aterrizaje"]
    B --> C["Tocar la estrella y sumar 10 puntos"]
    C --> D{"¿Se alcanzó la cuota?"}
    D -->|Faltan estrellas| A
    D -->|Cuota alcanzada| E["Entrar al faro iluminado"]
    D -->|Buscar puntos extra| A
    E -->|Niveles 1 a 4| A
```

**Una decisión típica.** En el Valle del Alba, cinco estrellas bastan para abrir el faro del este. Desde la cornisa central puedes subir hacia una estrella extra o bajar hacia la salida. La ruta superior da más puntos, pero una caída entre las islas consume una de las tres vidas de la campaña.

| Acción | Control o activación | Regla y resultado | Respuesta visible o audible |
| --- | --- | --- | --- |
| Desplazarse | Mantener ← / →, A / D o un botón direccional en pantalla. | Velocidad horizontal de 270 px/s. Soltar la dirección detiene el avance horizontal. Pulsar ambas direcciones también lo detiene. | El personaje mira hacia donde avanza y alterna dos poses de carrera al estar apoyado. |
| Saltar | Pulsar ↑, W, Espacio o **SALTAR**. | Acepta la orden hasta 95 ms después de dejar un borde y recuerda una pulsación hasta 130 ms antes de aterrizar. El impulso vertical de 500 px/s y la gravedad de 900 px/s² fijan el arco. Una segunda pulsación en el aire no añade impulso. | Cambia la pose, salen siete partículas de los pies y suena una nota breve. |
| Recoger | Tocar una estrella con el personaje. | Cada estrella activa otorga 10 puntos una sola vez. Desaparece y el contador del nivel avanza una unidad. | Destello de 18 partículas, tono agudo y actualización del marcador. |
| Esquivar | Observar desde una repisa, cambiar de dirección o saltar al aproximarse un bichito. | El contacto con el cuerpo del enemigo, incluso desde arriba, cuesta una vida si el personaje está vulnerable. El bichito sigue patrullando. | Sonido grave de impacto. Si quedan vidas, el protagonista reaparece, se tiñe de rojo y parpadea. |
| Pausar y reanudar | Esc o botón superior de pausa. Para continuar, Esc o **Seguir jugando**. | La escena de juego se suspende y se conserva el estado de la ronda. **Volver al menú** abandona la partida. | Una capa oscura cubre la arena y aparece el panel de pausa. |

### Superficies y finales de partida

- **Resorte.** Las flechas turquesas marcan una placa que lanza al jugador hacia arriba a 705 px/s al aterrizar. Durante el ascenso se puede corregir la dirección.
- **Cristal.** La grieta rosa y el parpadeo anuncian la rotura. A los 550 ms de pisarlo desaparece durante 1,8 segundos. Regresa a tiempo para permitir otro intento.
- **Avance.** Las estrellas valen 10 puntos. El aro muestra la cuota y cambia a dorado con la indicación «ENTRAR» al alcanzarla. Hay que acercarse a menos de 46 píxeles de su centro para pasar al siguiente mapa.
- **Daño.** Se pierde una vida por contacto con un vigía o al caer por debajo de y = 600. Si quedan vidas, el personaje vuelve a la isla inicial, conserva las estrellas y tiene 1,5 segundos de protección.
- **Victoria y derrota.** Entrar en el quinto faro completa la campaña. Perder la tercera vida abre la pantalla de derrota. Ambas pantallas muestran el récord local y permiten volver a jugar. Completar las cuotas mínimas da 290 puntos; recoger las 40 estrellas da 400.

## 4. Narrativa, mundo y personajes

Cinco faros marcan el camino a través de un archipiélago suspendido. Al caer la noche, sus aros quedan a oscuras. Una pequeña pegatina azul viaja de isla en isla para reunir la luz necesaria. Cada faro se enciende con las estrellas de su propio cielo.

El viaje empieza al alba y termina bajo la Corona Astral. El terreno cuenta la historia del lugar: el jardín impulsa al viajero, la cantera cede bajo sus pies y los vigías del puerto custodian los desembarcos.

| Entidad | Función y comportamiento |
| --- | --- |
| Pegatina azul | Corre, salta, cambia de dirección en el aire y lleva la luz hasta el faro. |
| Vigía | Patrulla un tramo horizontal de una plataforma. Invierte su dirección al llegar al extremo. El contacto desde cualquier lado cuesta una vida. |
| Estrella | Oscila sobre un apoyo y desaparece tras su recogida. Sirve de destino inmediato y recurso para el faro. |
| Faro | Permanece en la última plataforma, exhibe el progreso local y permite la salida cuando alcanza su cuota. |

## 5. Diseño de niveles y progresión

Cada nivel tiene nueve plataformas, ocho estrellas y una salida visible. La plataforma de partida funciona como punto seguro de reaparición. El jugador puede atravesar las repisas desde abajo y aterrizar sobre ellas.

![Valle del Alba con plataformas, ocho estrellas, punto de partida, tramo de patrulla y faro.](docs/gdd/mapa.svg)

**Lectura del mapa.** Desde la primera isla se asciende hacia el centro. La ruta se separa allí entre las islas altas del norte y el descenso hacia la patrulla al sureste. El faro está en el extremo derecho, por encima del camino bajo.

| Nivel | Cuota | Diseño del reto |
| --- | --- | --- |
| Valle del Alba | 5/8 | Aprender la distancia del salto en una escalera de piedra y elegir qué estrellas dejar atrás. Un vigía custodia la isla baja del este. |
| Jardín de los Resortes | 5/8 | Dos placas turquesa conectan alturas que superan el salto ordinario. El faro alto exige dirigir el rebote. |
| Cantera de Cristal | 6/8 | Alternar apoyos permanentes con escalones frágiles. La plataforma central permite detenerse para elegir la siguiente grieta. |
| Puerto del Eclipse | 6/8 | Se empieza a la derecha. Tres patrullas separadas vigilan desembarcos y el resorte occidental permite regresar por una ruta alta. |
| Corona Astral | 7/8 | El cristal inicial conduce a un resorte. Dos patrullas, un segundo resorte y una sola estrella prescindible obligan a planear el tramo final. |

## 6. Dirección de arte, audio e interfaz

### Referencias visuales del proyecto

![Lámina de referencia de las siluetas del protagonista azul, la estrella de cinco puntas y el bichito circular.](docs/gdd/pegatinas.svg)

**Forma y función.** Estas ilustraciones de referencia reproducen los rasgos de las texturas procedurales del juego. La estrella y el enemigo comparten tonos cálidos. La estrella se reconoce por sus cinco puntas y su oscilación. El bichito se identifica por su cuerpo circular, su cara y su desplazamiento a ras del suelo.

![Referencia de paisaje nocturno con islas flotantes y cielo del valle.](docs/gdd/paisaje.svg)

**Profundidad y superficies.** Las montañas se superponen en dos planos. Una franja luminosa delimita la superficie de aterrizaje sobre la roca oscura. Flechas y grietas distinguen los materiales incluso sin identificar su color.

| Color principal | Uso |
| --- | --- |
| Azul noche `#243959` | Cielo del primer archipiélago. |
| Azul intenso `#3478E5` | Cuerpo del protagonista. |
| Turquesa `#64FFE0` | Resorte y flechas de rebote. |
| Amarillo estrella `#FFC72C` | Objetivo de recolección. |
| Rosa `#FFACCC` | Cristal quebradizo. |

### Música y efectos

| Evento | Diseño sonoro | Función |
| --- | --- | --- |
| Música de la partida | Motivo repetido de ocho notas sinusoidales, una cada 250 ms. Cada cuarta nota suma un apoyo triangular una octava más grave. | Mantener un pulso regular mientras el jugador observa la patrulla. |
| Salto | Onda triangular, 390 Hz, 0,12 s. | Confirmar el despegue; es especialmente útil al pulsar cerca del borde. |
| Recolección | Onda sinusoidal, 880 Hz, 0,18 s. | Confirmar que el contacto contó incluso si el jugador ya mira la siguiente repisa. |
| Impacto | Onda de sierra, 145 Hz, 0,28 s. | Distinguir la pérdida de vida por su registro grave y timbre áspero. |

El resorte emite un tono triangular de 560 Hz. Al alcanzar la cuota, un tono sostenido de 1046,5 Hz acompaña el cambio del faro a dorado y la indicación «ENTRAR».

### HUD y navegación

| Zona de pantalla | Contenido y lectura |
| --- | --- |
| Franja superior, de izquierda a derecha | Puntos acumulados, vidas disponibles, estrellas del nivel sobre ocho y nivel actual sobre cinco. El nombre del archipiélago acompaña al número de nivel. |
| Extremo superior derecho | Botón de pausa, separado de los cuatro indicadores. |
| Parte inferior | En dispositivos táctiles, dos botones de dirección a la izquierda y **SALTAR** a la derecha. La separación deja visible el centro, donde se cruzan los recorridos. |
| Centro | Aviso temporal al completar un nivel. En pausa, panel con las acciones para continuar o salir. |

```mermaid
flowchart TD
    M["Menú y récord"] -->|Instrucciones| I["Panel de controles"]
    I -->|Entendido| M
    M -->|Jugar| J["Partida"]
    J -->|Esc o pausa| P["Pausa"]
    P -->|Seguir jugando| J
    P -->|Volver al menú| M
    J -->|Victoria o derrota| R["Resultados"]
    R -->|Jugar de nuevo| J
    R -->|Volver al menú| M
```

## 7. Alcance técnico y plan de producción

| Área | Herramienta o decisión |
| --- | --- |
| Motor y física | Phaser 3 con Arcade Physics. Escenario de una pantalla, colisiones con plataformas y detección de solapamiento con estrellas y enemigos. |
| Desarrollo | TypeScript y Vite. Cuatro escenas gestionan menú, partida, pausa y resultados. La escena de partida carga la geometría, la cuota, los materiales y las patrullas propios de cada mapa. |
| Arte y audio | Texturas dibujadas con Phaser Graphics. Música y efectos sintetizados con Web Audio. |
| Persistencia | Récord local por navegador mediante `localStorage`. |
| Repositorio | [puchaicela-christian-jueg-gr3 en GitHub](https://github.com/2026B-Sof-Jueg-Gr3/puchaicela-christian-jueg-gr3) |

### Matriz MoSCoW

| Prioridad | Alcance para el curso | Criterio de aceptación |
| --- | --- | --- |
| **Must have · imprescindible** | Movimiento y salto, colisiones, ocho estrellas por ronda, patrullas, tres vidas, cinco rondas y resultados. | Una partida nueva empieza en 0 puntos. El faro abre al alcanzar su cuota y el jugador avanza al entrar. El quinto faro da la victoria y la tercera pérdida de vida abre la derrota. |
| **Should have · importante** | Controles táctiles, pausa, instrucciones, efectos diferenciados y récord local. Estas funciones ya forman parte del diseño implementado. | Se puede identificar un impacto por el sonido, reanudar con las mismas estrellas pendientes y consultar el mejor resultado al volver al menú. |
| **Could have · opcional** | Incorporar un control de volumen si queda tiempo de producción. | El jugador podría ajustar el audio sin abandonar una ronda. |
| **Won’t have · fuera del MVP** | Multijugador, clasificación en línea, editor de mapas y campañas con escenarios adicionales. | La entrega se cierra con una campaña local de cinco archipiélagos. |

### Hitos y comprobación de la entrega

| Hito | Trabajo | Prueba de aceptación prevista |
| --- | --- | --- |
| 1. Validar el recorrido | Ajustar posiciones, desplazamiento y salto. | Alcanzar las ocho estrellas en cualquier orden elegido por el jugador y comprobar que una pulsación en el aire no produce otro salto. |
| 2. Cerrar la partida | Integrar patrullas, daño y cambios de ronda. | Recoger dos estrellas, recibir daño y verificar que quedan seis estrellas, dos vidas y 20 puntos. Entrar en el primer faro con cinco estrellas y conservar las dos vidas restantes. |
| 3. Integrar presentación | Revisar siluetas, audio, botones, instrucciones y pausa. | Alternar entre pausa y partida. Confirmar que al reanudar se mantiene el mismo nivel y que los botones de dirección y salto responden en pantalla táctil. |
| 4. Preparar entrega | Comprobar tipos, compilar y probar ambos finales en navegador. | Ejecutar `npm run build`. Completar las cinco rondas, volver a jugar, agotar las vidas y comprobar que el récord mayor se conserva tras recargar. |

Las reglas pueden consultarse en [la escena de juego](src/scenes/GameScene.ts), las formas y colores en [el módulo de arte](src/art.ts) y las señales sonoras en [el módulo de audio](src/audio.ts).
