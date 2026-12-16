<?php
/* Formulario de contacto de Indumetálicas.
   Envía la solicitud a comercial@indumetalicascol.com y regresa a la página de origen. */

$TO   = 'comercial@indumetalicascol.com';
$FROM = 'comercial@indumetalicascol.com'; // remitente del mismo dominio para que el correo no se marque como spam

function back($flag) {
    $page = 'index.html';
    if (!empty($_SERVER['HTTP_REFERER'])) {
        $ref = parse_url($_SERVER['HTTP_REFERER']);
        $host = $_SERVER['HTTP_HOST'] ?? '';
        if (!empty($ref['host']) && strcasecmp($ref['host'], $host) === 0 && !empty($ref['path'])) {
            $p = ltrim($ref['path'], '/');
            if (preg_match('~^[A-Za-z0-9_./-]*\.html$~', $p)) $page = $p;
        }
    }
    header('Location: /' . $page . '?' . $flag . '=1#contacto', true, 303);
    exit;
}

// Quita saltos de línea (evita inyección de cabeceras) y recorta.
function field($key, $max = 200) {
    $v = isset($_POST[$key]) ? trim((string) $_POST[$key]) : '';
    $v = str_replace(["\r", "\n", "%0a", "%0d"], ' ', $v);
    return mb_substr($v, 0, $max, 'UTF-8');
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') back('error');

// Trampa para bots: un campo oculto que las personas no llenan.
if (!empty($_POST['website'])) back('enviado');

$first   = field('first_name', 80);
$last    = field('last_name', 80);
$company = field('company', 120);
$phone   = field('phone', 30);
$email   = field('email', 120);
$origin  = field('origin', 120);
$message = isset($_POST['message']) ? mb_substr(trim((string) $_POST['message']), 0, 3000, 'UTF-8') : '';

if ($first === '' || $last === '' || $company === '' || $phone === '') back('error');
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $email = '';

$h = function ($s) { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); };

$subject = '=?UTF-8?B?' . base64_encode('Nueva solicitud web: ' . $first . ' ' . $last . ' (' . $company . ')') . '?=';
$body = '<html><body style="font-family:Arial,sans-serif;font-size:14px">'
      . '<h2 style="margin:0 0 12px">Nueva solicitud desde el sitio web</h2>'
      . '<p><strong>Nombre:</strong> ' . $h($first . ' ' . $last) . '</p>'
      . '<p><strong>Empresa:</strong> ' . $h($company) . '</p>'
      . '<p><strong>Teléfono:</strong> ' . $h($phone) . '</p>'
      . '<p><strong>Correo:</strong> ' . ($email !== '' ? $h($email) : '—') . '</p>'
      . '<p><strong>Página:</strong> ' . $h($origin) . '</p>'
      . '<p><strong>Mensaje:</strong><br>' . nl2br($h($message)) . '</p>'
      . '</body></html>';

$headers  = "From: Sitio web Indumetalicas <{$FROM}>\r\n";
if ($email !== '') $headers .= "Reply-To: {$email}\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/html; charset=UTF-8\r\n";

back(mail($TO, $subject, $body, $headers) ? 'enviado' : 'error');
