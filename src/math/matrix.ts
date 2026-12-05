export type Matrix = readonly (readonly number[])[];

export function matrix(rows: readonly (readonly number[])[]): Matrix {
	const width = rows[0]?.length ?? 0;
	if (rows.some((row) => row.length !== width)) throw new Error("Matrix rows must have equal length.");
	return rows.map((row) => [...row]);
}

export function identity(size: number): number[][] {
	return Array.from({ length: size }, (_, row) =>
		Array.from({ length: size }, (_, column) => (row === column ? 1 : 0))
	);
}

export function zeros(rows: number, columns: number): number[][] {
	return Array.from({ length: rows }, () => Array.from({ length: columns }, () => 0));
}

export function transpose(a: Matrix): number[][] {
	const result = zeros(a[0]?.length ?? 0, a.length);
	for (let row = 0; row < a.length; row++) {
		for (let column = 0; column < (a[row]?.length ?? 0); column++) {
			result[column]![row] = a[row]![column]!;
		}
	}
	return result;
}

export function multiplyMatrices(a: Matrix, b: Matrix): number[][] {
	if (a.length === 0 || b.length === 0) return [];
	if (a[0]!.length !== b.length) {
		throw new Error(`Matrix dimensions are incompatible: ${a.length}x${a[0]!.length} and ${b.length}x${b[0]!.length}.`);
	}
	const result = zeros(a.length, b[0]!.length);
	for (let row = 0; row < a.length; row++) {
		for (let column = 0; column < b[0]!.length; column++) {
			let total = 0;
			for (let index = 0; index < b.length; index++) total += a[row]![index]! * b[index]![column]!;
			result[row]![column] = total;
		}
	}
	return result;
}

export function multiplyVector(a: Matrix, v: readonly number[]): number[] {
	if (a[0]?.length !== v.length) throw new Error("Matrix and vector dimensions are incompatible.");
	return a.map((row) => row.reduce((total, value, index) => total + value * v[index]!, 0));
}

export function determinant(a: Matrix): number {
	if (a.length === 0) return 1;
	if (a.length !== a[0]!.length) throw new Error("The determinant requires a square matrix.");
	if (a.length === 1) return a[0]![0]!;
	if (a.length === 2) return a[0]![0]! * a[1]![1]! - a[0]![1]! * a[1]![0]!;
	let total = 0;
	for (let column = 0; column < a.length; column++) {
		const minor = a.slice(1).map((row) => row.filter((_, index) => index !== column));
		total += (column % 2 === 0 ? 1 : -1) * a[0]![column]! * determinant(minor);
	}
	return total;
}

export function inverse(a: Matrix): number[][] {
	if (a.length !== (a[0]?.length ?? 0)) throw new Error("The inverse requires a square matrix.");
	const size = a.length;
	const augmented = a.map((row, index) => [...row, ...identity(size)[index]!]);
	for (let column = 0; column < size; column++) {
		let pivot = column;
		for (let row = column + 1; row < size; row++) {
			if (Math.abs(augmented[row]![column]!) > Math.abs(augmented[pivot]![column]!)) pivot = row;
		}
		if (Math.abs(augmented[pivot]![column]!) < 1e-14) throw new Error("The matrix is singular.");
		const temporary = augmented[column]!;
		augmented[column] = augmented[pivot]!;
		augmented[pivot] = temporary;
		const pivotValue = augmented[column]![column]!;
		augmented[column] = augmented[column]!.map((value) => value / pivotValue);
		for (let row = 0; row < size; row++) {
			if (row === column) continue;
			const factor = augmented[row]![column]!;
			if (factor === 0) continue;
			augmented[row] = augmented[row]!.map((value, index) => value - factor * augmented[column]![index]!);
		}
	}
	return augmented.map((row) => row.slice(size));
}

export interface Eigenpair {
	readonly values: readonly number[];
	readonly vectors: readonly (readonly number[])[];
}

export function eigenvalues2x2(a: Matrix): Eigenpair {
	if (a.length !== 2 || a[0]?.length !== 2 || a[1]?.length !== 2) {
		throw new Error("Only 2x2 eigenvalue computation is supported.");
	}
	const [[a00, a01], [a10, a11]] = a as [[number, number], [number, number]];
	const trace = a00 + a11;
	const det = a00 * a11 - a01 * a10;
	const discriminant = trace * trace - 4 * det;
	if (discriminant < 0) {
		return { values: [], vectors: [] };
	}
	const root = Math.sqrt(discriminant);
	const lambda1 = (trace + root) / 2;
	const lambda2 = (trace - root) / 2;
	const vectors: number[][] = [];
	for (const lambda of [lambda1, lambda2]) {
		const vector =
			Math.abs(a01) >= Math.abs(a10)
				? [a01, lambda - a00]
				: [lambda - a11, a10];
		const length = Math.hypot(vector[0]!, vector[1]!);
		vectors.push(length === 0 ? [1, 0] : [vector[0]! / length, vector[1]! / length]);
	}
	return { values: [lambda1, lambda2], vectors };
}

export function solveLinearSystemMatrix(a: Matrix, b: readonly number[]): number[] {
	return multiplyVector(inverse(a), b);
}
