# helpdesk

Tiny ticket viewer. No framework, PHP 8.2.

    php -S 127.0.0.1:8080        # then open http://127.0.0.1:8080/?action=bug
    php tests/smoke.php          # smoke test

Pages live in `pages/view_<action>.php`; `index.php` picks one from `?action=`.
