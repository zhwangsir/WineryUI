import { useState, createContext, useContext } from "motion/react";
import { motion, useReducedMotion } from "motion/react";
import "../css/form.css";

const FormContext = createContext(null);

/**
 * WineryUI · Form — editorial「Form Layout」配方。
 * 支持表单验证、布局、提交。
 * 所有数值来自 --winery-* 令牌（form.css），组件本身零硬编码。
 *
 * @param {function} onSubmit - 提交回调
 * @param {function} onValidate - 验证回调
 * @param {string} layout - 布局：vertical / horizontal / inline
 */
export function Form({ onSubmit, onValidate, layout = "vertical", children, ...rest }) {
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const reduced = useReducedMotion();

  const handleSubmit = (e) => {
    e.preventDefault();
    const valid = onValidate ? onValidate(values) : true;
    if (valid) {
      onSubmit?.(values);
    }
  };

  const handleChange = (name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  return (
    <FormContext.Provider value={{ values, errors, touched, handleChange, handleBlur }}>
      <form className={"wui-form wui-form--" + layout} onSubmit={handleSubmit} {...rest}>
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

export function FormItem({ label, name, required, error, children, ...rest }) {
  const ctx = useContext(FormContext);
  const value = ctx?.values?.[name] || "";
  const hasError = ctx?.errors?.[name] || error;
  const isTouched = ctx?.touched?.[name];

  const handleChange = (e) => {
    ctx?.handleChange(name, e.target.value);
  };

  const handleBlur = () => {
    ctx?.handleBlur(name);
  };

  return (
    <div className={"wui-form__item" + (hasError ? " wui-form__item--error" : "")} {...rest}>
      {label && (
        <label className="wui-form__label" htmlFor={name}>
          {label}
          {required && <span className="wui-form__required">*</span>}
        </label>
      )}
      <div className="wui-form__control">
        {typeof children === "function" 
          ? children({ value, onChange: handleChange, onBlur: handleBlur, error: hasError })
          : children
        }
      </div>
      {hasError && (
        <span className="wui-form__error">{hasError}</span>
      )}
    </div>
  );
}

export default Form;
