import type { ValidationFinding } from "./types";
export type { ValidationFinding } from "./types";
export interface PhysicsSolution<T> {
	readonly result: T;
	readonly assumptions: readonly string[];
	readonly findings: readonly ValidationFinding[];
	readonly valid: boolean;
}
export function effective(value: number): boolean {
	return Number.isFinite(value);
}
export function finding(severity: ValidationFinding["severity"], code: string, message: string): ValidationFinding {
	return { severity, code, message };
}
export function errorFinding(code: string, message: string): ValidationFinding {
	return finding("error", code, message);
}
export function warningFinding(code: string, message: string): ValidationFinding {
	return finding("warning", code, message);
}
export function solve<T>(result: T, assumptions: readonly string[], findings: readonly ValidationFinding[]): PhysicsSolution<T> {
	return { result, assumptions, findings, valid: !findings.some((entry) => entry.severity === "error") };
}
export function checkFinite(entries: readonly (readonly [string, number])[], findings: ValidationFinding[]): void {
	for (const [name, value] of entries) {
		if (!Number.isFinite(value)) findings.push(errorFinding("NUM_NOT_FINITE", `${name} must be a finite number.`));
	}
}
export function checkPositive(entries: readonly (readonly [string, number])[], findings: ValidationFinding[], allowZero = false): void {
	for (const [name, value] of entries) {
		if (!Number.isFinite(value)) {
			findings.push(errorFinding("NUM_NOT_FINITE", `${name} must be a finite number.`));
			continue;
		}
		if (allowZero ? value < 0 : value <= 0) findings.push(errorFinding("NUM_NOT_POSITIVE", `${name} must be ${allowZero ? "nonnegative" : "positive"}.`));
	}
}
export function checkAngle(angleDeg: number, findings: ValidationFinding[], name = "angle", min = 0, max = 90, allowBoundary = true): void {
	if (!Number.isFinite(angleDeg)) {
		findings.push(errorFinding("ANGLE_NOT_FINITE", `${name} must be a finite angle.`));
		return;
	}
	const below = allowBoundary ? angleDeg < min : angleDeg <= min;
	const above = allowBoundary ? angleDeg > max : angleDeg >= max;
	if (below || above) findings.push(errorFinding("ANGLE_OUT_OF_RANGE", `${name} must lie ${allowBoundary ? "within" : "strictly within"} ${min}° to ${max}°.`));
}
export function netOf(findings: readonly ValidationFinding[]): boolean {
	return !findings.some((entry) => entry.severity === "error");
}
