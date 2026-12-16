<?php
/* Copia este archivo como App_Data/smtp.php EN EL SERVIDOR y llena los datos.
   smtp.php no se sube a GitHub (.gitignore) porque lleva la contraseña.

   Dónde encontrar los datos en SmarterASP.NET:
   Panel de control > Email > (tu dominio) > Mail Server settings.
   SmarterASP exige autenticación SMTP: el usuario es el correo completo
   y el remitente (from) debe ser ese mismo correo. */

return [
    'host'     => 'mail5016.site4now.net',          // = mail.indumetalicascol.com (servidor de SmarterASP)
    'port'     => 8889,                             // 25 u 8889 sin cifrado; 465 (SSL) o 587 (TLS) cifrado
    'secure'   => '',                               // '' , 'tls' (587) o 'ssl' (465)
    'username' => 'comercial@indumetalicascol.com',
    'password' => 'CONTRASEÑA-DEL-BUZÓN',
    'from'     => 'comercial@indumetalicascol.com',
    'to'       => 'comercial@indumetalicascol.com',
];
