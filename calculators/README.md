# Engineering Calculators

Browser-based engineering tools for preliminary MIM and CNC cost and process screening. Each tool uses plain HTML, CSS, and JavaScript, shows its formulas, and does not require an email address or account.

## Available tools

| Tool | Path | Description |
| :--- | :--- | :--- |
| **MIM vs. CNC Cost Comparison Calculator** | [`mim-vs-cnc/`](./mim-vs-cnc/) | Compares amortized tooling and unit cost for MIM and CNC machining, and estimates break-even volume. Default figures are editable demonstration parameters, not a formal quote. |
| **MIM Design Checklist** | [`mim-design-checklist/`](./mim-design-checklist/) | Interactive 28-item DFM self-check and readiness scorer. Live tool: [https://www.epochsymbol.com/tools/mim-design-checklist/](https://www.epochsymbol.com/tools/mim-design-checklist/). |

Open [`mim-vs-cnc/index.html`](./mim-vs-cnc/index.html) in a browser, or read [`mim-vs-cnc/README.md`](./mim-vs-cnc/README.md) for usage, formulas, limitations, and the test command:

```bash
cd calculators/mim-vs-cnc
node test-calculator.js
```

Open [`mim-design-checklist/index.html`](./mim-design-checklist/index.html) in a browser, or use the live page at <https://www.epochsymbol.com/tools/mim-design-checklist/>. Usage notes and the 28 DFM items are in [`mim-design-checklist/README.md`](./mim-design-checklist/README.md).

```bash
cd calculators/mim-design-checklist
node test-checklist.js
```

## Planned tools

- **MIM vs. PM Process Selection Tool:** Guided screening between Metal Injection Molding and press-and-sinter powder metallurgy using geometry, volume, density, and tolerance inputs.
- **MIM Material Selection Reference:** Filter common MIM alloys by functional priorities.

## License

- Calculator source code (HTML, CSS, and JavaScript) is licensed under the [MIT License](../LICENSE-CODE-MIT.txt). Copyright (c) 2026 EPOCH SYMBOL.
- Markdown documentation, including this file, is licensed under [CC BY 4.0](../LICENSE-DOCS-CC-BY-4.0.txt).

See the repository [LICENSE](../LICENSE).
