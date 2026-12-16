# tiny-api

`handle({ method, url, user, body })` serves `/users`, `/orders`, `/products`, `/invoices` and `/refunds`:
`GET /<resource>` (paging with `page`, `limit`, search with `q`), `GET /<resource>/<id>`, `POST /<resource>` and
`GET /<resource>.csv` (admins only). Data lives in `data/<resource>/<id>.json`.
