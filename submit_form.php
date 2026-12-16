<?php
/* Formulario de contacto de Indumetálicas.
   SmarterASP.NET exige SMTP autenticado (la función mail() de PHP no entrega),
   así que se envía con PHPMailer usando los datos de App_Data/smtp.php. */

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/lib/phpmailer/Exception.php';
require __DIR__ . '/lib/phpmailer/PHPMailer.php';
require __DIR__ . '/lib/phpmailer/SMTP.php';

function back($flag) {
    $page = 'index.html';
    if (!empty($_SERVER['HTTP_REFERER'])) {
        $ref  = parse_url($_SERVER['HTTP_REFERER']);
        $host = preg_replace('~:\d+$~', '', $_SERVER['HTTP_HOST'] ?? '');
        if (!empty($ref['host']) && strcasecmp($ref['host'], $host) === 0 && !empty($ref['path'])) {
            $p = ltrim($ref['path'], '/');
            if ($p === '' ) $p = 'index.html';
            if (preg_match('~^[A-Za-z0-9_./-]*\.html$~', $p)) $page = $p;
        }
    }
    header('Location: /' . $page . '?' . $flag . '=1#contacto', true, 303);
    exit;
}

function field($key, $max = 200) {
    $v = isset($_POST[$key]) ? trim((string) $_POST[$key]) : '';
    $v = str_replace(["\r", "\n"], ' ', $v);
    return mb_substr($v, 0, $max, 'UTF-8');
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') back('error');
if (!empty($_POST['website'])) back('enviado'); // trampa para bots

$first   = field('first_name', 80);
$last    = field('last_name', 80);
$company = field('company', 120);
$phone   = field('phone', 30);
$email   = field('email', 120);
$origin  = field('origin', 120);
$message = isset($_POST['message']) ? mb_substr(trim((string) $_POST['message']), 0, 3000, 'UTF-8') : '';

if ($first === '' || $last === '' || $company === '' || $phone === '') back('error');
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $email = '';

$cfgFile = __DIR__ . '/App_Data/smtp.php';
if (!is_file($cfgFile)) { error_log('Indumetalicas: falta App_Data/smtp.php'); back('error'); }
$cfg = require $cfgFile;

$h = function ($s) { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); };

$mail = new PHPMailer(true);
try {
    $mail->isSMTP();
    $mail->Host       = $cfg['host'];
    $mail->Port       = (int) $cfg['port'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $cfg['username'];
    $mail->Password   = $cfg['password'];
    if (!empty($cfg['secure'])) $mail->SMTPSecure = $cfg['secure'];
    else $mail->SMTPAutoTLS = false;
    $mail->CharSet    = 'UTF-8';
    $mail->Timeout    = 20;

    $mail->setFrom($cfg['from'], 'Sitio web Indumetálicas');
    $mail->addAddress($cfg['to']);
    if ($email !== '') $mail->addReplyTo($email, $first . ' ' . $last);

    $mail->isHTML(true);
    $mail->Subject = 'Nueva solicitud web: ' . $first . ' ' . $last . ' (' . $company . ')';
    $mail->Body = '<html><body style="font-family:Arial,sans-serif;font-size:14px">'
        . '<h2 style="margin:0 0 12px">Nueva solicitud desde el sitio web</h2>'
        . '<p><strong>Nombre:</strong> ' . $h($first . ' ' . $last) . '</p>'
        . '<p><strong>Empresa:</strong> ' . $h($company) . '</p>'
        . '<p><strong>Teléfono:</strong> ' . $h($phone) . '</p>'
        . '<p><strong>Correo:</strong> ' . ($email !== '' ? $h($email) : '—') . '</p>'
        . '<p><strong>Página:</strong> ' . $h($origin) . '</p>'
        . '<p><strong>Mensaje:</strong><br>' . nl2br($h($message)) . '</p>'
        . '</body></html>';
    $mail->AltBody = "Nombre: $first $last\nEmpresa: $company\nTeléfono: $phone\nCorreo: $email\nPágina: $origin\n\n$message";

    $mail->send();
    back('enviado');
} catch (Exception $e) {
    error_log('Indumetalicas SMTP: ' . $mail->ErrorInfo);
    back('error');
}
