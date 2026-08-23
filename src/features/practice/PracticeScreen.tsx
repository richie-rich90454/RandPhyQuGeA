import {Toolbar} from "../../components/ui";
import {ControlToolbarTop} from "../../components/practice/ControlToolbarTop";
import {ControlToolbarBottom} from "../../components/practice/ControlToolbarBottom";
import {MainContent} from "../../components/practice/MainContent";
/** Practice screen: the control toolbar plus the main practice surface. */
export function PracticeScreen() {
	return (
		<>
			<Toolbar label="Practice controls">
				<ControlToolbarTop />
				<ControlToolbarBottom />
			</Toolbar>
			<MainContent />
		</>
	);
}
