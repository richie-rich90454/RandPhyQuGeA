export function downloadText(filename: string, text: string, mime = "text/plain;charset=utf-8"): void {
	const blob = new Blob([text], { type: mime });
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement("a");
	anchor.href = url;
	anchor.download = filename;
	anchor.rel = "noopener";
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
	setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function downloadJson(filename: string, value: unknown): void {
	downloadText(filename, JSON.stringify(value, null, 2), "application/json;charset=utf-8");
}

export function openPrintableHtml(html: string): void {
	const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
	const opened = window.open(url, "_blank", "noopener,noreferrer");
	if (!opened) {
		URL.revokeObjectURL(url);
		throw new Error("The browser blocked the printable document. Allow pop-ups for this site and try again.");
	}
	setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function toCsv(rows: readonly (readonly (string | number)[])[]): string {	return rows
		.map((row) =>
			row
				.map((cell) => {
					const text = String(cell);
					return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
				})
				.join(",")
		)
		.join("\n");
}
