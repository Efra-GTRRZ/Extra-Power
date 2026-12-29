# Efra Extra Power

Descomprime el ZIP y abre index.html para ver la presentación Iris. Los enlaces GO y SIEMPRE abren efra.html en la misma pestaña. En celular, SIEMPRE se ilumina cerca del final sin cambiar de página automáticamente. En Extra Power, la i del plan muestra una breve explicación al pasar el mouse o tocarla.

Para actualizar GitHub, conserva index.html y efra.html juntos en la raíz y sube la carpeta assets completa. No hace falta instalar nada. Las tipografías de Google y los enlaces externos requieren Internet.

El portafolio amplía las capturas en la misma página. La X roja o Esc cierran la vista. «Visitar» abre el sitio del proyecto en otra pestaña.


Plus Powers: el botón está debajo del portafolio de efra.html. Abre la galería Órbita 3D mediante JavaScript en la misma página. Los cinco botones de WhatsApp usan el número de contacto de la web. La galería se pausa al interactuar y continúa después de 3 segundos de inactividad (no se mueve mientras se ven los detalles ni si el dispositivo solicita movimiento reducido). El servicio de música incluye Catálogo, que abre la playlist de YouTube en otra pestaña.


Portafolio Pinwheel 3D: ocho proyectos dispuestos radialmente, giro automático lento, arrastre con mouse o dedo, flechas y puntos para seleccionar. Al tocar una captura, se abre la misma ventana ampliada con su enlace Visitar. Se incluyen Villa Paraíso y Centrovet. La galería se detiene al interactuar, respeta movimiento reducido y mantiene el portafolio estático si JavaScript no está disponible.

## Ajustes nuevos
- Pinwheel: pausa de 2 segundos; gestos táctiles separados del mouse. El desplazamiento vertical sigue navegando por la página.
- Plus Powers: pausa de 3 segundos después de interactuar (intervalo normal de 7,2 segundos), condiciones agregadas y mensajes WhatsApp específicos.
- Leer blog abre power-blog.html. el título POWER BLOG combina POWER Electric Acid (cian eléctrico a lima con resplandor y barrido animado) y BLOG cromado; la marca conserva el acabado platino. El acceso administrativo está reservado a https://vl.extra-power.pro/; no hay enlace al panel en la web pública.

## Activar Power Blog en Cloudflare Workers
El HTML local permite revisar el diseño, pero no autenticar ni guardar artículos. El panel y la base de datos necesitan el Worker. No hay contraseñas ni artículos de ejemplo en el ZIP.

### A. Si todavía no configuraste Power Blog
1. En Cloudflare > Workers & Pages, identifica el nombre exacto del Worker que sirve extra-power.pro. En wrangler.jsonc, el nombre provisional es extra-power. Corrígelo si tu Worker tiene otro nombre.
2. En Storage & Databases > D1 SQL Database, crea una base llamada power-blog (o reutiliza la existente). El UUID de tu base existente power-blog (5be2a310-8130-4d99-a13a-2d9e09e924e7) ya está incorporado en wrangler.jsonc. El binding se llama BLOG_DB; si usas otra base, cambia su UUID.
3. Abre la consola de esa base D1, copia y ejecuta el contenido de migrations/0001_power_blog.sql. Es idempotente: conserva los artículos existentes. Alternativa por terminal: npx wrangler d1 migrations apply power-blog --remote.
4. En el Worker, Settings > Variables and Secrets > Add, configura ADMIN_USERNAME y ADMIN_PASSWORD con tipo Secret, no Text. Usa una contraseña única, de al menos 12 caracteres (preferiblemente 16 o más). No guardes las credenciales en GitHub ni en HTML. Si ya configuraste los secretos, no tienes que cambiarlos.

### B. Actualizar el repositorio y desplegar
1. Descomprime el ZIP. Actualiza los archivos de la raíz y las carpetas assets, worker, scripts y migrations en el repositorio conectado al Worker. Elimina el antiguo admin.html del repositorio; se reemplaza por vl.html.
2. Conserva el UUID de la base D1 existente y el nombre exacto del Worker. Si el despliegue está conectado a GitHub, revisa el comando de despliegue npx wrangler deploy y la raíz del proyecto. El comando de construcción node scripts/build.mjs está incluido en wrangler.jsonc; genera public/ automáticamente. No subas únicamente archivos HTML como un sitio estático: el Worker debe ejecutarse antes de servir recursos (run_worker_first: true).
3. Verifica que el binding BLOG_DB apunta a tu base y que el despliegue termina correctamente. No borres los dominios actuales extra-power.pro ni www.extra-power.pro.

### C. Conectar el subdominio privado
1. Cloudflare > Workers & Pages > selecciona el mismo Worker > Settings > Domains & Routes > Add > Custom Domain.
2. Introduce vl.extra-power.pro (si el formulario separa dominio y subdominio, selecciona extra-power.pro y escribe vl). Activa Production si aparece la opción y confirma.
3. Cloudflare crea el registro DNS y gestiona el certificado TLS. Si detecta un registro DNS conflictivo, revisa solamente el registro de vl, sin tocar los de la web principal. No hace falta contratar otro dominio.
4. Cuando esté activo, abre https://vl.extra-power.pro/ e inicia sesión. No se debe añadir /vl.html a la URL. El Worker sirve vl.html internamente solo en esa raíz. Todos los endpoints administrativos están bloqueados en otros dominios, incluso workers.dev.
5. Comprueba que extra-power.pro y www.extra-power.pro siguen funcionando; extra-power.pro/admin.html y extra-power.pro/vl.html deben devolver 404. Verifica que puedes guardar un borrador y publicar uno, y que aparece en https://extra-power.pro/power-blog.html.

El panel permite crear, editar, publicar y eliminar artículos; las imágenes de portada son URLs HTTPS opcionales; el contenido es texto con saltos de línea. No incluye subida de ficheros al servidor.
La seguridad no depende del nombre oculto: se requiere autenticación del servidor, sesión privada de 8 horas mediante cookie HttpOnly, Secure y sin atributo Domain, validación de origen, consultas parametrizadas y límite de intentos de acceso por IP. Cambiar la contraseña invalida sesiones. No se ha realizado una auditoría profesional de seguridad. Como capa adicional opcional, se puede habilitar Cloudflare Access para vl.extra-power.pro.
Documentación: https://developers.cloudflare.com/workers/configuration/routing/custom-domains/ ; https://developers.cloudflare.com/d1/get-started/ ; https://developers.cloudflare.com/workers/configuration/secrets/ ; https://developers.cloudflare.com/workers/static-assets/binding/

**Estado de configuración del proyecto (29 de diciembre de 2026):** ya se creó el subdominio vl.extra-power.pro y la base D1 con sus tres tablas. Antes de agregar secretos en Cloudflare, despliega el Worker nuevo desde GitHub con el código incluido. En Settings > Builds verifica que el comando de despliegue sea exactamente npx wrangler deploy (sin --assets ni --config apuntando a un archivo antiguo). wrangler.jsonc incluye el comando de preparación y el binding D1. No hace falta crear las tablas de nuevo. Una vez completado el despliegue, configura los dos secretos privados y verifica la sesión.
