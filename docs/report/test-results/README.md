# Test results used by `npm run test-report`

Saved outputs of one full test run. To refresh them (with `npm run dev` running), from `backend/`:

```sh
R=../docs/report/test-results
date "+%d %b %Y %H:%M %z" > $R/run-date.txt
npx vitest run --project unit --project api --coverage --coverage.reporter=json-summary --coverage.reporter=html --reporter=default --reporter=json --outputFile.json=$R/vitest.json
cp coverage/coverage-summary.json $R/
npx newman run test/postman/FreshNest.postman_collection.json -e test/postman/FreshNest-Local.postman_environment.json -r cli,json --reporter-json-export $R/newman.json; npx tsx test/postman-cleanup.ts
npx vitest run --project e2e --reporter=default --reporter=json --outputFile.json=$R/e2e.json
rm -f $R/screenshots/*.png; cp test/e2e/screenshots/*.png $R/screenshots/
```

Then `npm run test-report` in `docs/report/`.
