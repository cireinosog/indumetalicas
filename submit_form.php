<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $first_name = htmlspecialchars($_POST['first_name']);
    $last_name = htmlspecialchars($_POST['last_name']);
    $name = $first_name.' '.$last_name;
    $company = htmlspecialchars($_POST['company']);
    $phone = htmlspecialchars($_POST['phone']);
    $message = htmlspecialchars($_POST['message']);

    $to = "sitaram.ambalaonline@gmail.com"; // Replace with your email
    $email = "info@webtesting.co.in";
    $subject = "New Contact Form Submission";
    $body = "
    <html>
    <body>
        <p><strong>Name:</strong> $name</p>
        <p><strong>Company:</strong> $company</p>
        <p><strong>Phone:</strong> $phone</p>
        <p><strong>Message:</strong>$message</p>
    </body>
    </html>";
    $headers = "From: $first_name <$email>\r\n";
    $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
   

    if (mail($to, $subject, $body, $headers)) {
        echo "<script>alert('Form submitted successfully!'); window.location.href='index.html#contact';</script>";
    } else {
        echo "<script>alert('Failed to send the form. Please try again.'); window.location.href='index.html#contact';</script>";
    }
} else {
    echo "<script>alert('Invalid request.'); window.location.href='index.html#contact';</script>";
}
?>
