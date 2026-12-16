# Publicar el sitio en SmarterASP.NET

Hosting: SmarterASP.NET, plan .NET Advance (Windows, IIS 10, URL Rewrite 2, PHP).

## 1. Qué se sube

Todo el contenido de `indumetalicas-publicar.zip` va a la **raíz del sitio** (la carpeta donde hoy está `index.html`):

| Archivo / carpeta | Para qué |
|---|---|
| `*.html`, `404.html` | Páginas del sitio |
| `assets/` | CSS, JS, fotos optimizadas e íconos |
| `favicon.ico`, `favicon.svg` | Ícono del navegador |
| `submit_form.php` + `lib/phpmailer/` | Envío del formulario por SMTP |
| `App_Data/smtp.example.php` | Plantilla de la configuración de correo |
| `web.config` | HTTPS, caché, tipos de archivo, página 404, bloqueo de carpetas privadas |

## 2. Configurar el correo del formulario (obligatorio)

SmarterASP **exige autenticación SMTP**: la función `mail()` de PHP no entrega correos allí.
Por eso el formulario usa PHPMailer.

1. En el panel de SmarterASP: **Email** → buzón `comercial@indumetalicascol.com` → datos del servidor de correo (host SMTP y puertos).
2. En el servidor, copia `App_Data/smtp.example.php` como `App_Data/smtp.php` y llena: `host`, `port`, `secure`, `password`.
   - Puertos que documenta SmarterASP: 25 u 8889 (sin cifrado), 465 (`'ssl'`) o 587 (`'tls'`).
   - El usuario y el remitente deben ser el mismo correo.
3. **No subas `smtp.php` a GitHub** (ya está en `.gitignore`). La carpeta `App_Data` queda bloqueada al público por `web.config`.

El buzón `comercial@` está en SmarterASP. Según el DNS del dominio (consultado el 16/12/2026):

- `mail.indumetalicascol.com` → `mail5016.site4now.net` (servidor SMTP; ya está en la plantilla)
- MX → `igw16.site4now.net` (solo recibe correo)
- SPF `v=spf1 a mx include:_spf.site4now.net -all`: autoriza enviar desde los servidores de SmarterASP, así que los correos del formulario no deberían caer en spam.

El panel de SmarterASP indica **puerto 587** (ya está en la plantilla con `secure => 'tls'`, conexión cifrada). Solo falta poner la contraseña del buzón.

Si el envío falla, prueba en este orden: `8889` con `secure` vacío, luego `25` con `secure` vacío.

## 3. PHP

En el panel, confirma que el sitio tiene PHP activo (versión 8.x recomendada; PHPMailer 6.10 funciona desde PHP 5.5).

## 4. SSL

`web.config` redirige todo a `https://`. El certificado SSL debe estar activo en el panel **antes** de subir el `web.config`; si no, el sitio no abrirá.

## 5. Limpiar el servidor

Borra del servidor (no se usan y algunos son un riesgo):

- `default.asp` (página temporal del hosting)
- `*.pfx` (certificados: además deben retirarse de GitHub y reemplazarse)
- `error_log`, `web.config.bkup240220250440`
- `assets/css/style.css`, `responsive.css`, `owl.css`, `owl-theme.css`, `font.css`
- `assets/js/jQuery.js`, `owl.js`, `custom.js`, `banner-carousel.js`, carpeta `assets/font/`

## 6. Probar

1. Abre el sitio y una ficha de producto; revisa el ícono en la pestaña.
2. Envía el formulario: debe volver a la misma página con el mensaje “Gracias…” y llegar el correo a `comercial@`.
3. Si sale “No pudimos enviar…”, revisa la contraseña y luego los puertos alternativos de la sección 2.
4. Abre una URL que no exista (`/prueba`) para ver la página 404.

## Si aparece "500 - Internal server error"

En IIS ese error casi siempre significa que el `web.config` tiene una entrada que el servidor ya define (entrada duplicada).

1. Renombra `web.config` a `web.config.off` y recarga. Si el sitio abre, el problema está en `web.config`.
2. No configures el documento predeterminado en el panel: ya lo define `web.config`. Si el panel lo escribe en el archivo, queda duplicado y da 500.
3. El subdominio de pruebas (`pruebas.indumetalicascol.co`) no tiene SSL; `web.config` solo fuerza `https` en `indumetalicascol.com` y `indumetalicascol.com.co` (con o sin `www`).
