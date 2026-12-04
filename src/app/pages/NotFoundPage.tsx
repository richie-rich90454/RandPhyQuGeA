import type { JSX } from "@solidjs/web";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";

export function NotFoundPage(): JSX.Element {
	return (
		<div class="page narrow">
			<PageHeader
				eyebrow="Navigation"
				title="This page does not exist."
				lede="The address may be incomplete or the material may belong to a part of the curriculum that has not been opened yet."
				actions={<Button href="/" variant="primary">Return home</Button>}
			/>
		</div>
	);
}
