import {describe, it, expect, vi} from "vitest";
import {useState} from "react";
import {render, screen, fireEvent} from "@testing-library/react";
import {Slider, type SliderProps} from "../Slider";
// jsdom lacks ResizeObserver, required by @radix-ui/react-slider's use-size.
class ResizeObserverStub {
	observe() {}
	unobserve() {}
	disconnect() {}
}
if (!("ResizeObserver" in globalThis)) {
	(globalThis as {ResizeObserver: unknown}).ResizeObserver=ResizeObserverStub;
}
// Adjusted internals for Radix migration:
// - thumbs are Radix SliderThumb spans (role="slider"), not native range inputs;
// - interaction is keyboard-based and requires focusing a thumb first
//   (Radix steps valueIndexToChangeRef set on focus);
// - the slider is controlled through a stateful harness, matching how
//   consumers bind it to store state;
// - the >=1 unit gap is enforced natively by Radix (minStepsBetweenThumbs),
//   so colliding steps are rejected without firing onChange;
// - min-thumb label association is via aria-label instead of <label htmlFor>.
function renderSlider(props: Partial<SliderProps> = {}) {
	const handleChange=vi.fn<(value: [number, number]) => void>();
	function Harness() {
		const [value, setValue]=useState<[number, number]>(props.value ?? [2, 5]);
		return <Slider min={1} max={7} {...props} value={value} onChange={next => {
			handleChange(next);
			setValue(next);
		}} />;
	}
	const view=render(<Harness />);
	return {handleChange, unmount: view.unmount};
}
function getSliders(): [HTMLElement, HTMLElement] {
	const sliders=screen.getAllByRole<HTMLElement>("slider");
	expect(sliders.length).toBe(2);
	return [sliders[0]!, sliders[1]!];
}
describe("Slider", () => {
	it("renders two slider thumbs", () => {
		renderSlider();
		expect(getSliders().length).toBe(2);
	});
	it("prevents min from equaling or exceeding max when adjacent", () => {
		const {handleChange, unmount}=renderSlider({min: 1, max: 2, value: [1, 2]});
		const sliders=getSliders();
		sliders[0].focus();
		fireEvent.keyDown(sliders[0], {key: "ArrowRight"});
		expect(handleChange).not.toHaveBeenCalled();
		expect(sliders[0].getAttribute("aria-valuenow")).toBe("1");
		unmount();
		const second=renderSlider({min: 1, max: 2, value: [1, 2]});
		const sliders2=getSliders();
		sliders2[1].focus();
		fireEvent.keyDown(sliders2[1], {key: "ArrowLeft"});
		expect(second.handleChange).not.toHaveBeenCalled();
		expect(sliders2[1].getAttribute("aria-valuenow")).toBe("2");
	});
	it("maintains at least one unit gap for wider ranges", () => {
		const {handleChange, unmount}=renderSlider({min: 1, max: 10, value: [3, 7]});
		const sliders=getSliders();
		sliders[0].focus();
		for (let i = 0; i < 4; i++) {
			fireEvent.keyDown(sliders[0], {key: "ArrowRight"});
		}
		expect(handleChange).toHaveBeenLastCalledWith([6, 7]);
		expect(sliders[0].getAttribute("aria-valuenow")).toBe("6");
		unmount();
		const second=renderSlider({min: 1, max: 10, value: [3, 7]});
		const sliders2=getSliders();
		sliders2[1].focus();
		for (let i = 0; i < 4; i++) {
			fireEvent.keyDown(sliders2[1], {key: "ArrowLeft"});
		}
		expect(second.handleChange).toHaveBeenLastCalledWith([3, 4]);
		expect(sliders2[1].getAttribute("aria-valuenow")).toBe("4");
	});
	it("calls onChange with new values", () => {
		const {handleChange}=renderSlider();
		const sliders=getSliders();
		sliders[0].focus();
		fireEvent.keyDown(sliders[0], {key: "ArrowRight"});
		expect(handleChange).toHaveBeenCalledWith([3, 5]);
		handleChange.mockClear();
		sliders[1].focus();
		fireEvent.keyDown(sliders[1], {key: "ArrowLeft"});
		expect(handleChange).toHaveBeenCalledWith([3, 4]);
	});
	it("exposes aria-valuemin, aria-valuemax, aria-valuenow, and aria-valuetext", () => {
		renderSlider({min: 1, max: 7, value: [2, 5]});
		const sliders=getSliders();
		expect(sliders[0]?.getAttribute("aria-valuemin")).toBe("1");
		expect(sliders[0]?.getAttribute("aria-valuemax")).toBe("7");
		expect(sliders[0]?.getAttribute("aria-valuenow")).toBe("2");
		expect(sliders[0]?.getAttribute("aria-valuetext")).toBe("Minimum value 2");
		expect(sliders[1]?.getAttribute("aria-valuemin")).toBe("1");
		expect(sliders[1]?.getAttribute("aria-valuemax")).toBe("7");
		expect(sliders[1]?.getAttribute("aria-valuenow")).toBe("5");
		expect(sliders[1]?.getAttribute("aria-valuetext")).toBe("Maximum value 5");
	});
	it("renders label and associates it with the min thumb via aria-label", () => {
		renderSlider({label: "Difficulty"});
		const input=screen.getByRole("slider", {name: "Minimum Difficulty"}) as HTMLElement;
		expect(input).toBeDefined();
		expect(screen.getByText("Difficulty")).toBeDefined();
	});
	it("renders error message and sets aria-invalid", () => {
		renderSlider({error: "Invalid range", label: "Difficulty"});
		const sliders=getSliders();
		expect(sliders[0]?.getAttribute("aria-invalid")).toBe("true");
		expect(sliders[1]?.getAttribute("aria-invalid")).toBe("true");
		expect(screen.getByText("Invalid range")).toBeDefined();
	});
	it("renders hint and sets aria-describedby", () => {
		renderSlider({hint: "Select a range", label: "Difficulty"});
		const sliders=getSliders();
		const describedBy=sliders[0]?.getAttribute("aria-describedby");
		expect(describedBy).toBeTruthy();
		expect(screen.getByText("Select a range").id).toBe(describedBy);
	});
	it("error and hint both appear in aria-describedby", () => {
		renderSlider({error: "Invalid", hint: "Select a range", label: "Difficulty"});
		const sliders=getSliders();
		const describedBy=sliders[0]?.getAttribute("aria-describedby") as string;
		const error=screen.getByText("Invalid");
		const hint=screen.getByText("Select a range");
		expect(describedBy).toContain(error.id);
		expect(describedBy).toContain(hint.id);
	});
	it("renders filled track segment with correct style", () => {
		renderSlider({min: 1, max: 7, value: [2, 5]});
		const track=screen.getByTestId("slider-filled-track");
		expect(track.style.left).toBe("16.666666666666664%");
		expect(track.style.width).toBe("50%");
	});
	it("collapses both values when min equals max in props", () => {
		const {handleChange}=renderSlider({min: 5, max: 5, value: [5, 5]});
		const sliders=getSliders();
		expect(sliders[0]?.getAttribute("aria-valuenow")).toBe("5");
		expect(sliders[1]?.getAttribute("aria-valuenow")).toBe("5");
		fireEvent.keyDown(sliders[0], {key: "ArrowRight"});
		expect(handleChange).not.toHaveBeenCalled();
	});
});
