import { cloneElement, createContext, isValidElement, useContext, useId, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "../css/form.css";

const FormContext = createContext(null);

function mergeDescribedBy(...values) {
  const ids = [];
  for (const value of values) {
    if (!value) continue;
    for (const id of String(value).split(/\s+/)) {
      if (id && !ids.includes(id)) ids.push(id);
    }
  }
  return ids.join(" ") || undefined;
}

/**
 * WineryUI · Form — editorial「Form Layout」配方。
 * 支持受控校验、布局、提交；FormItem 自动关联 label / 错误提示与控件的 aria 属性。
 * 所有数值来自 --winery-* 令牌（form.css），组件本身零硬编码。
 *
 * onValidate(values) 返回 true / truthy 表示通过；返回 false 表示不通过；
 * 返回 { field: message } 表示不通过并按字段给出错误文案。
 */
export function Form({
  onSubmit,
  onValidate,
  onChange,
  layout = "vertical",
  children,
  className = "",
  ...rest
}) {
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const valuesRef = useRef(values);
  const reduced = useReducedMotion();
  valuesRef.current = values;

  const runValidation = (currentValues) => {
    if (!onValidate) return { valid: true, errors: {} };
    const result = onValidate(currentValues);
    if (result && typeof result === "object") return { valid: false, errors: result };
    if (result) return { valid: true, errors: {} };
    return { valid: false, errors: {} };
  };

  const applyValidation = (currentValues) => {
    const outcome = runValidation(currentValues);
    setErrors(outcome.errors);
    return outcome;
  };

  const handleChange = (name, value) => {
    const next = { ...valuesRef.current, [name]: value };
    valuesRef.current = next;
    setValues(next);
    setTouched((previous) => ({ ...previous, [name]: true }));
    onChange?.(next);
    if (submitted) applyValidation(next);
  };

  const handleBlur = (name) => {
    setTouched((previous) => ({ ...previous, [name]: true }));
    if (submitted) applyValidation(valuesRef.current);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const outcome = applyValidation(valuesRef.current);
    setSubmitted(true);
    if (outcome.valid) onSubmit?.(valuesRef.current);
  };

  const contextValue = useMemo(
    () => ({ values, errors, touched, submitted, handleChange, handleBlur, setErrors }),
    [values, errors, touched, submitted]
  );

  return (
    <FormContext.Provider value={contextValue}>
      <form
        className={["wui-form", `wui-form--${layout}`, className].filter(Boolean).join(" ")}
        onSubmit={handleSubmit}
        noValidate
        {...rest}
      >
        {children}
        <div className="wui-form__actions">
          <motion.button
            type="submit"
            className="wui-form__submit"
            whileHover={reduced ? undefined : { scale: 1.02 }}
            whileTap={reduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
          >
            提交
          </motion.button>
        </div>
      </form>
    </FormContext.Provider>
  );
}

export function FormItem({
  label,
  name,
  required = false,
  error,
  id,
  className = "",
  children,
  "aria-describedby": externalDescription,
  ...rest
}) {
  const ctx = useContext(FormContext);
  const generatedId = useId();
  const controlId = id ?? `wui-form-item-${generatedId}`;
  const errorId = `${controlId}-error`;
  const value = ctx?.values?.[name] ?? "";
  const fieldError = ctx?.errors?.[name] ?? error ?? null;
  const showError = !!fieldError && (error !== undefined || !!ctx?.submitted || !!ctx?.touched?.[name]);
  const describedBy = mergeDescribedBy(externalDescription, showError ? errorId : null);

  const handleChange = (event) => {
    ctx?.handleChange(name, event?.target?.value ?? event);
  };

  const handleBlur = () => {
    ctx?.handleBlur(name);
  };

  const content = isValidElement(children)
    ? cloneElement(children, {
        id: children.props.id ?? controlId,
        required: children.props.required ?? (required || undefined),
        "aria-required": children.props["aria-required"] ?? (required || undefined),
        "aria-invalid": showError || children.props["aria-invalid"],
        "aria-describedby": mergeDescribedBy(children.props["aria-describedby"], describedBy),
        onChange: (event) => {
          children.props.onChange?.(event);
          handleChange(event);
        },
        onBlur: (event) => {
          children.props.onBlur?.(event);
          handleBlur();
        },
      })
    : typeof children === "function"
      ? children({
          value,
          onChange: handleChange,
          onBlur: handleBlur,
          error: showError ? fieldError : null,
          id: controlId,
          required: required || undefined,
          "aria-required": required || undefined,
          "aria-invalid": showError || undefined,
          "aria-describedby": describedBy,
        })
      : children;

  return (
    <div
      className={["wui-form__item", showError ? "wui-form__item--error" : "", className].filter(Boolean).join(" ")}
      {...rest}
    >
      {label ? (
        <label className="wui-form__label" htmlFor={controlId}>
          {label}
          {required ? <span className="wui-form__required" aria-hidden="true">*</span> : null}
        </label>
      ) : null}
      <div className="wui-form__control">{content}</div>
      {showError ? (
        <span className="wui-form__error" id={errorId} role="alert">
          {fieldError}
        </span>
      ) : null}
    </div>
  );
}

export default Form;
