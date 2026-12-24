Keep the planner deterministic and independent of the browser. Use local calendar days. Test that every estimated minute is completed, scheduled or explicitly unallocated. Run node --test before packaging. Never commit real student data.
After changing any offline app file, run node release.cjs before node --test and include the generated index.html and sw.js in the release.
