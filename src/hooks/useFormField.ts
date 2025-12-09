import { useState } from 'react';

export function useFormField<T>(initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onChangeValue = (next: T) => {
    setValue(next);
    if (touched) setError(null);
  };

  const onBlur = (validate?: (value: T) => string | null) => {
    setTouched(true);
    if (validate) setError(validate(value));
  };

  return { value, setValue: onChangeValue, error, setError, touched, setTouched, onBlur };
}

export default useFormField;
