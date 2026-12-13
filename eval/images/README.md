# Evaluation Images Folder

Drop your 30+ labeled waste test photos here (JPG or PNG) matching the filenames in `eval/dataset.json` (or update `eval/dataset.json` to match your own filenames).

Then run from the project root:

```bash
npm run eval
```

The script will output an accuracy table and failure list to your terminal and save `eval/results.md` + `eval/results.json` for Chapter 6 of your project report.
