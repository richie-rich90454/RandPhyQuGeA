import {useEffect, useRef} from "react";
import {useServices} from "./useServices";
import {usePracticeStore, selectCurrentQuestion} from "../stores/practiceStore";
export function useMcqHotReconfig(): void {
	let {session: sessionService}=useServices();
	let sessionServiceRef=useRef(sessionService);
	useEffect(() => {
		sessionServiceRef.current=sessionService;
	}, [sessionService]);
	let mcqEnabled=usePracticeStore(state => state.mcqEnabled);
	let prevMcqEnabledRef=useRef(mcqEnabled);
	let generationRef=useRef(0);
	useEffect(() => {
		if (mcqEnabled===prevMcqEnabledRef.current) {
			return;
		}
		prevMcqEnabledRef.current=mcqEnabled;
		let generation=++generationRef.current;
		let state=usePracticeStore.getState();
		let session=state.session;
		let currentQuestion=selectCurrentQuestion(state);
		if (!session || !currentQuestion || session.isFinished || !session.isActive) {
			return;
		}
		let targetMode=mcqEnabled ? "choice" as const : "free" as const;
		if (currentQuestion.input_mode===targetMode) {
			return;
		}
		void (async () => {
			await sessionServiceRef.current.regenerateCurrentQuestionAs(targetMode);
			if (generation!==generationRef.current) {
				return;
			}
			let updatedSession=sessionServiceRef.current.getSession();
			usePracticeStore.setState({
				session: updatedSession,
				userAnswer: "",
				selectedChoiceIndex: -1,
				showFeedback: false,
				lastResult: null,
			});
		})();
	}, [mcqEnabled]);
}


