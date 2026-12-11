<?php
/**
 * PrimaDent — form handler (booking, review, résumé).
 * Sends the submission to the clinic mailbox. Requires PHP mail() on the hosting.
 * JS requests (Accept: application/json) get JSON; plain form posts are redirected to /success/.
 */
declare(strict_types=1);

const TO_EMAIL   = 'primadent.info@gmail.com';
const FROM_EMAIL = 'no-reply@primadent.com.ua';
const MAX_FILE   = 8 * 1024 * 1024; // 8 MB
const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'pdf', 'doc', 'docx'];

$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function respond(bool $ok, string $message, int $code = 200): void {
    global $wantsJson;
    if ($wantsJson) {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ' . ($ok ? '/success/' : '/kontakti/?error=1'), true, 303);
    }
    exit;
}

function field(string $key, int $max = 2000): string {
    $v = trim((string)($_POST[$key] ?? ''));
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', $v) ?? '';
    return mb_substr($v, 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(false, 'Method not allowed', 405);
}

// Honeypot: bots fill hidden fields. Pretend success.
if (field('website') !== '') {
    respond(true, 'OK');
}

$form    = field('form', 100) ?: 'Заявка з сайту';
$name    = field('name', 120);
$phone   = field('phone', 40);
$topic   = field('topic', 200);
$doctor  = field('doctor', 200);
$date    = field('date', 20);
$time    = field('time', 40);
$comment = field('comment', 4000);
$first   = field('first_visit', 10);
$page    = field('page', 300);

$isReview = str_starts_with($form, 'Відгук');
if (mb_strlen($name) < 2) {
    respond(false, 'Вкажіть ім’я', 422);
}
if (!$isReview && strlen(preg_replace('/\D/', '', $phone)) < 10) {
    respond(false, 'Вкажіть коректний номер телефону', 422);
}
if ($isReview && mb_strlen($comment) < 10) {
    respond(false, 'Напишіть кілька слів відгуку', 422);
}

// Simple rate limit: 1 submission per 20 s per session
session_start();
if (isset($_SESSION['last_submit']) && time() - (int)$_SESSION['last_submit'] < 20) {
    respond(false, 'Заявку вже надіслано. Спробуйте ще раз за кілька секунд.', 429);
}
$_SESSION['last_submit'] = time();

$rows = [
    'Форма'        => $form,
    'Ім’я'         => $name,
    'Телефон'      => $phone,
    'Тема / послуга' => $topic,
    'Лікар'        => $doctor,
    'Бажана дата'  => $date,
    'Зручний час'  => $time,
    'Перший візит' => $first,
    'Коментар'     => $comment,
    'Сторінка'     => $page,
    'Час'          => date('d.m.Y H:i'),
];
$html = '<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">';
foreach ($rows as $k => $v) {
    if ($v === '') continue;
    $html .= '<tr><td style="color:#666;border-bottom:1px solid #eee">' . htmlspecialchars($k) . '</td><td style="border-bottom:1px solid #eee"><b>' . nl2br(htmlspecialchars($v)) . '</b></td></tr>';
}
$html .= '</table>';

$subject = '=?UTF-8?B?' . base64_encode("PrimaDent: {$form} — {$name}") . '?=';
$boundary = 'pd_' . bin2hex(random_bytes(8));
$headers = [
    'MIME-Version: 1.0',
    'From: =?UTF-8?B?' . base64_encode('Сайт ПрімаДент') . '?= <' . FROM_EMAIL . '>',
    "Content-Type: multipart/mixed; boundary=\"{$boundary}\"",
];

$body = "--{$boundary}\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
      . chunk_split(base64_encode($html)) . "\r\n";

if (!empty($_FILES['file']) && ($_FILES['file']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK) {
    $f = $_FILES['file'];
    $ext = strtolower(pathinfo((string)$f['name'], PATHINFO_EXTENSION));
    if ($f['size'] > MAX_FILE || !in_array($ext, ALLOWED_EXT, true)) {
        respond(false, 'Файл завеликий або непідтримуваного формату', 422);
    }
    $fname = 'attachment.' . $ext;
    $body .= "--{$boundary}\r\nContent-Type: application/octet-stream; name=\"{$fname}\"\r\n"
           . "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"{$fname}\"\r\n\r\n"
           . chunk_split(base64_encode((string)file_get_contents($f['tmp_name']))) . "\r\n";
}
$body .= "--{$boundary}--";

$sent = mail(TO_EMAIL, $subject, $body, implode("\r\n", $headers));
respond($sent, $sent ? 'OK' : 'Не вдалося надіслати', $sent ? 200 : 500);
