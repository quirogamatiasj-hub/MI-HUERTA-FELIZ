# Mi Huertita Feliz: administración

## Cómo entrar

El botón **Administrar** está en el pie de página, en la última línea de la web. También puedes abrir `/#admin` o `/admin`. La primera vez pulsa **Acceder** e introduce tu contraseña. Si la pierdes, ejecuta `npm run admin:clave` en la consola privada del servidor para generar una nueva.

## Uso del panel

1. **Portada y textos:** edita el título, la bienvenida, la introducción a los ejemplos y la descripción de la guía.
2. **Fichas de cultivo:** añade, edita o elimina ejemplos con fotografía, categoría, luz, riego, recipiente, pasos y un consejo opcional.
3. **Consejos:** publica consejos cortos en «Consejos de la huertita». Cada consejo tiene título, tema (Siembra, Riego, Luz y clima, Suelo y sustrato, Cuidados o Cosecha), texto y una fotografía opcional. Los nuevos aparecen primero; usa **Subir** y **Bajar** para ordenarlos. Si eliminas todos, la sección se oculta.
4. **Visitas:** cuántas personas abrieron la página, cuánto tiempo permanecieron, desde qué web llegaron (TikTok, Facebook, Instagram, Google, acceso directo u otra) y con qué dispositivo. Solo se muestra al propietario con la sesión abierta.
5. **Temas legales:** edita el aviso de privacidad, la política de cookies, los términos de uso y la divulgación de afiliación. Escribe `{email}` donde quieras que aparezca tu correo de contacto.
6. **Enlaces y comunidad:** cambia el enlace de afiliado de Hotmart, la invitación al grupo de WhatsApp, tus perfiles sociales y el correo de contacto. Un perfil vacío se oculta. Enlaces iniciales: Hotmart `https://go.hotmart.com/X108807664R` y el grupo de WhatsApp configurado en `src/data/huerta.json`.
7. **Vista previa** y **Publicar cambios:** comprueba el borrador y publícalo con tu contraseña. Una revisión antigua no puede sobrescribir una publicación más nueva.

Los borradores se guardan en el almacenamiento local del navegador y no contienen contraseñas. Si compartes el dispositivo, descarta los borradores y cierra sesión.

## Conteo de visitas y privacidad

El contador es anónimo: cada vez que alguien abre la página cuenta como una visita y, mientras la pestaña está visible, el navegador envía un aviso cada 20 segundos para sumar el tiempo. Solo se guardan el recuento, los segundos, la etiqueta de origen y el tipo de dispositivo. No se guardan direcciones IP, agentes de usuario ni datos personales, y no se usan cookies ni almacenamiento en el dispositivo de la visita: el identificador es aleatorio y solo vive en la memoria de la pestaña. Si el navegador activa «No rastrear» o Global Privacy Control, no se envía nada. Tus propias visitas también cuentan. El conteo empieza en la fecha de instalación; no hay datos anteriores.

## Temas legales

Los textos incluidos son un punto de partida genérico en español. Revísalos y adáptalos a la legislación de tu país y a tu situación antes de publicarlos; no sustituyen el asesoramiento de un profesional. Conviene conservar la divulgación de afiliación, porque los programas de afiliados suelen exigirla. El correo de contacto inicial (`hola@mihuertitafeliz.com`) es un ejemplo: cámbialo por el tuyo en **Enlaces y comunidad**.

## Clave del propietario

Con una sesión abierta, **Cambiar contraseña** al pie del panel permite elegir una clave nueva. El cambio requiere la contraseña actual y cierra todas las sesiones. `npm run admin:clave` genera una contraseña aleatoria y la muestra una sola vez en la consola; volver a ejecutarlo restablece la clave e invalida las sesiones anteriores. Para elegir la clave, configura `HUERTITA_ADMIN_PASSWORD` (entre 12 y 128 caracteres) en el entorno seguro del proceso. No uses variables con prefijo `VITE_` para secretos.

## Desarrollo y publicación

Requiere Node.js 20.19 o posterior. `npm run dev` levanta la web y su API en un mismo origen. Para producción, ejecuta `npm ci`, `npm run build` y `npm start`; el servidor sirve `dist/` y `/api/` en el puerto `PORT` (3000 por defecto). Usa HTTPS con un proxy inverso y `NODE_ENV=production` para las cookies seguras. Ejecuta una instancia del servidor por directorio de datos.

Configura un disco persistente para `HUERTITA_DATA_DIR`, fuera del proyecto y del directorio web. La ruta por defecto es `~/.mi-huertita-feliz`. Haz copias privadas de `publicacion.json`, `propietario.json` y `estadisticas.json`. Nunca publiques estos archivos en `public/` o `dist/`. Las sesiones caducan a las dos horas y se cierran al reiniciar el servidor; la publicación, la clave y las estadísticas sobreviven si el disco es persistente.

**Un alojamiento exclusivamente estático no puede publicar ediciones ni contar visitas.** La web se verá completa (fotos y tipografías viajan dentro de `dist/index.html`) y el panel permitirá borradores y vistas previas locales, con un aviso de que la API no está conectada.

## Animaciones

Al abrir la página desde el inicio se muestra una animación de entrada breve (el brote del logotipo y una cortina que se levanta); no se repite al navegar por la web ni al entrar con un enlace directo. La portada entra palabra por palabra con un subrayado dibujado y un paralaje suave; el resto de secciones aparece al desplazarse y las tarjetas se inclinan con el ratón. Con la preferencia «reducir movimiento» no se aplica ninguna animación.

## Comprobaciones

`npm test` comprueba el acceso, la validación, la persistencia, los conflictos de edición, el cierre de sesión y el conteo de visitas. `npx tsc --noEmit` comprueba tipos; `npm run build` genera el sitio.

## Recursos visuales

La portada es una imagen ilustrativa de un huerto casero. Las fotografías proceden de Pexels: Noémi Móricz (34316700), Zoran Milosavljevic (14208722), Jelena Juhnevica (8512063), Greta Hoffman (7728879), Nikolaeva Nastia (13319597), Kampus Production (7658789), Artem Lysenko (5919766), kaboompics (4750386), Rain Photography (31374933), Gustavo Fring (4894653), Aleem Ahmad (4764041) y Han (18099440). Las tipografías locales conservan sus licencias OFL en `src/assets/fonts/`.
