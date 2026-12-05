export type ErrorCategory =
	| "physics"
	| "mathematics"
	| "dimensions"
	| "numerical"
	| "generation"
	| "content"
	| "storage"
	| "import"
	| "simulation"
	| "browser"
	| "validation";

export interface AppError {
	readonly code: string;
	readonly category: ErrorCategory;
	readonly message: string;
	readonly detail?: string;
	readonly recovery?: string;
}

export type Result<T, E = AppError> = { ok: true; value: T } | { ok: false; error: E };

export function ok<T>(value: T): Result<T, never> {
	return { ok: true, value };
}

export function fail<T = never>(
	code: string,
	category: ErrorCategory,
	message: string,
	detail?: string,
	recovery?: string
): Result<T> {
	return { ok: false, error: { code, category, message, detail, recovery } };
}

export function appError(
	code: string,
	category: ErrorCategory,
	message: string,
	detail?: string,
	recovery?: string
): AppError {
	return { code, category, message, detail, recovery };
}

export function unwrap<T>(result: Result<T>): T {
	if (!result.ok) {
		throw new Error(`${result.error.code}: ${result.error.message}`);
	}
	return result.value;
}

export function describeError(error: AppError): string {
	return error.detail ? `${error.message} ${error.detail}` : error.message;
}

export type ValidationSeverity = "error" | "warning" | "info";

export interface ValidationIssue {
	readonly severity: ValidationSeverity;
	readonly code: string;
	readonly message: string;
}

export function issue(severity: ValidationSeverity, code: string, message: string): ValidationIssue {
	return { severity, code, message };
}
