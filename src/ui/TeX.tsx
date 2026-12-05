import { createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import katex from "katex";

export interface TeXProps {
	readonly source: string;
	readonly display?: boolean;
	readonly class?: string;
}

export function renderTeX(source: string, display = false): string {
	try {
		return katex.renderToString(source, {
			displayMode: display,
			throwOnError: false,
			strict: "ignore",
			trust: false,
			output: "htmlAndMathml"
		});
	} catch {
		return `<span class="tex-error" role="note">Invalid mathematical expression</span>`;
	}
}

export function TeX(props: TeXProps): JSX.Element {
	const html = createMemo(() => renderTeX(props.source, props.display ?? false));
	return (
		<span
			class={`${props.class ?? ""} ${props.display ? "tex-display" : "tex-inline"}`.trim()}
			innerHTML={html()}
		/>
	);
}

const MATH_PATTERN = /\$([^$]+)\$/g;

export function RichText(props: { text: string; class?: string }): JSX.Element {
	const parts = createMemo(() => {
		const result: Array<{ kind: "text" | "math"; value: string }> = [];
		let last = 0;
		for (const match of props.text.matchAll(MATH_PATTERN)) {
			const index = match.index ?? 0;
			if (index > last) result.push({ kind: "text", value: props.text.slice(last, index) });
			result.push({ kind: "math", value: match[1] ?? "" });
			last = index + match[0].length;
		}
		if (last < props.text.length) result.push({ kind: "text", value: props.text.slice(last) });
		return result;
	});
	return (
		<span class={props.class}>
			{parts().map((part) =>
				part.kind === "math" ? <TeX source={part.value} /> : <>{part.value}</>
			)}
		</span>
	);
}
