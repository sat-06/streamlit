/**
 * Copyright (c) Streamlit Inc. (2018-2022) Snowflake Inc. (2022-2026)
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 */

import {
  memo,
  ReactElement,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react"

import { FormsContext } from "~lib/components/core/FormsContext"
import { ScriptRunContext } from "~lib/components/core/ScriptRunContext"
import AlertElement from "~lib/components/elements/AlertElement/AlertElement"
import { Kind } from "~lib/components/shared/AlertContainer/AlertContainer"
import { useRequiredContext } from "~lib/hooks/useRequiredContext"
import { ScriptRunState } from "~lib/ScriptRunState"
import { WidgetStateManager } from "~lib/WidgetStateManager"

import { StyledErrorContainer, StyledForm } from "./styled-components"

export interface Props {
  formId: string
  clearOnSubmit: boolean
  enterToSubmit: boolean
  children?: ReactNode
  widgetMgr: WidgetStateManager
  border: boolean
  overflow?: React.CSSProperties["overflow"]
}

const MISSING_SUBMIT_BUTTON_WARNING =
  "**Missing Submit Button**" +
  "\n\nThis form has no submit button, which means that user interactions will " +
  "never be sent to your Streamlit app." +
  "\n\nTo create a submit button, use the `st.form_submit_button()` function." +
  "\n\nFor more information, refer to the " +
  "[documentation for forms](https://docs.streamlit.io/develop/api-reference/execution-flow/st.form)."

function Form(props: Props): ReactElement {
  const {
    formId,
    widgetMgr,
    children,
    clearOnSubmit,
    enterToSubmit,
    border,
    overflow,
  } = props

  const { formsData } = useRequiredContext(FormsContext)
  const submitButtons = formsData.submitButtons.get(formId)
  const hasSubmitButton =
    submitButtons !== undefined && submitButtons.length > 0

  const { scriptRunState } = useContext(ScriptRunContext)
  const scriptNotRunning = scriptRunState === ScriptRunState.NOT_RUNNING

  useEffect(() => {
    widgetMgr.setFormSubmitBehaviors(formId, clearOnSubmit, enterToSubmit)
  }, [widgetMgr, formId, clearOnSubmit, enterToSubmit])

  const [showWarning, setShowWarning] = useState(false)

  // ✅ FIX: Move warning logic into useEffect
  useEffect(() => {
    if (hasSubmitButton) {
      setShowWarning(false)
    } else if (!hasSubmitButton && scriptNotRunning) {
      setShowWarning(true)
    }
  }, [hasSubmitButton, scriptNotRunning])

  let submitWarning: ReactElement | undefined
  if (showWarning) {
    submitWarning = (
      <StyledErrorContainer>
        <AlertElement body={MISSING_SUBMIT_BUTTON_WARNING} kind={Kind.ERROR} />
      </StyledErrorContainer>
    )
  }

  return (
    <StyledForm
      className="stForm"
      data-testid="stForm"
      border={border}
      overflow={overflow}
    >
      {children}
      {submitWarning}
    </StyledForm>
  )
}

export default memo(Form)
