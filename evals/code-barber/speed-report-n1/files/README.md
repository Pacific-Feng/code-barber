# sales-report

Nightly sales reports.

    node bin/report.js regions
    node bin/report.js pick 1,2,3
    npm test

`audit=` on stderr is checked by the compliance job: it must match the number of gold-profile reads in `db.audit`. `queries=` is just for us.
