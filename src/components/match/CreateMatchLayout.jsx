import HeroArtwork from "../common/HeroArtwork.jsx";
import { useLayoutEffect, useRef } from "react";
import { CreateMatchIntentSection } from "./CreateMatchIntentSection.jsx";
import { CreateMatchDetailsSection } from "./CreateMatchDetailsSection.jsx";
import { CreateMatchCourtRosterSection } from "./CreateMatchCourtRosterSection.jsx";
import { CreateMatchPolicyReviewSection } from "./CreateMatchPolicyReviewSection.jsx";

function focusCreateField(container, field) {
  const target = container?.querySelector(`[data-create-field="${field}"]`) ?? container;
  const disclosure = target?.closest("details") ?? target?.querySelector(":scope > details.create-disclosure");
  if (disclosure) disclosure.open = true;
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: "center", behavior: "instant" });
}

export function CreateMatchLayout({ context }) {
  const {
    Badge, MatchCreationWizardActions, MatchCreationWizardNav, creationWizardSteps, draft, embedded, finalWizardStep,
    app, getRoomRemakeWarningCopy, goToWizardStep, isMatchRecordRoom, isRecordCreateIntent, isSoloRecord, isTournamentRoom, navigate,
    onCancel, remakeDraft, setDraft, submit, submitDisabled, submitFeedback, submitIssue, submitting,
    wizardStep,
  } = context;
  const stepContentRef = useRef(null);
  const previousStepRef = useRef(wizardStep);
  const pendingFieldRef = useRef(null);
  const currentStepLabel = creationWizardSteps.find((step) => step.id === wizardStep)?.label;
  const fixSubmitIssue = () => {
    if (!submitIssue) return;
    const step = creationWizardSteps.some((item) => item.id === submitIssue.step) ? submitIssue.step : creationWizardSteps[0].id;
    if (step === wizardStep) focusCreateField(stepContentRef.current, submitIssue.field);
    else {
      pendingFieldRef.current = submitIssue.field;
      goToWizardStep(step);
    }
  };

  useLayoutEffect(() => {
    if (previousStepRef.current === wizardStep) return;
    previousStepRef.current = wizardStep;
    if (pendingFieldRef.current) {
      focusCreateField(stepContentRef.current, pendingFieldRef.current);
      pendingFieldRef.current = null;
      return;
    }
    stepContentRef.current?.focus({ preventScroll: true });
    stepContentRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [wizardStep]);

  return (
<form
      className="page-stack create-match-page"
      aria-busy={submitting}
      onSubmit={(event) => event.preventDefault()}
      onPointerDownCapture={(event) => {
        const activeElement = event.currentTarget.ownerDocument.activeElement;
        if (activeElement?.tagName === "INPUT" && activeElement.type === "number" && activeElement.value === "" && activeElement !== event.target) {
          activeElement.blur();
        }
      }}
    >
      {!embedded ? <header className={`page-header create-match-hero ui-page-hero ui-design-app-hero ${isRecordCreateIntent ? "is-record" : "is-match"}`}>
        <div className="ui-page-hero__copy">
          <h1>{isRecordCreateIntent ? "기록하기" : "경기/대회 만들기"}</h1>
          {remakeDraft ? <Badge tone="orange">{remakeDraft.repeatMatch ? "이전 경기 설정을 불러왔습니다. 새 일정을 확인해 주세요." : "취소된 방 설정을 불러왔습니다. 새 일정을 확인해 주세요."}</Badge> : null}
          {remakeDraft && !remakeDraft.repeatMatch ? <p className="form-warning">{getRoomRemakeWarningCopy(remakeDraft.remakeExpectedCount)}</p> : null}
          {remakeDraft?.remakeInviteCount ? (
            <label className="room-remake-reinvite">
              <input
                type="checkbox"
                checked={Boolean(draft.remakeReinvite)}
                disabled={submitting}
                onChange={(event) => setDraft((current) => ({ ...current, remakeReinvite: event.target.checked }))}
              />
              <span>
                <strong>
                  {remakeDraft.remakeTeamBId
                    ? remakeDraft.repeatMatch ? "이전 상대 팀에 재경기 초대 보내기" : "이전 상대 팀에 새 초대장 보내기"
                    : `이전 참가자 ${remakeDraft.remakeInviteCount}명 다시 초대`}
                </strong>
                <small>기존 참가 상태는 복사하지 않으며 새 방에서 다시 수락해야 합니다.</small>
              </span>
            </label>
          ) : null}
        </div>
        <HeroArtwork motif="basket" placement="side" />
      </header> : null}

      <MatchCreationWizardNav currentStep={wizardStep} steps={creationWizardSteps} onStepChange={goToWizardStep} disabled={submitting} />

      <div ref={stepContentRef} className="content-grid wide-left create-match-step-content" tabIndex={-1} role="region" aria-label={`${currentStepLabel} 입력`} inert={submitting ? "" : undefined}>
        <CreateMatchIntentSection context={context} />

        <CreateMatchDetailsSection context={context} />

        <CreateMatchCourtRosterSection context={context} />

        <CreateMatchPolicyReviewSection context={context} />
      </div>
      <MatchCreationWizardActions
        currentStep={wizardStep}
        steps={creationWizardSteps}
        onStepChange={goToWizardStep}
        disabled={submitting}
        submitLabel={wizardStep === finalWizardStep
          ? submitting
            ? "저장 중..."
            : app.demoPreview
            ? "로그인하고 이어서 만들기"
            : isSoloRecord
            ? "기록 저장"
            : isMatchRecordRoom
              ? "경기 기록 만들기"
              : isTournamentRoom
                ? "대회 생성"
                : "경기 생성"
          : ""}
        submitDisabled={app.demoPreview ? submitting : submitDisabled || submitting}
        submitFeedback={wizardStep === finalWizardStep ? submitFeedback : ""}
        submitIssue={!app.demoPreview && submitDisabled ? submitIssue : null}
        onFixIssue={fixSubmitIssue}
        onSubmit={submit}
        onCancel={() => {
          if (onCancel) onCancel();
          else navigate("/app");
        }}
      />
    </form>
  );
}
