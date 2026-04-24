import { FormError } from '../types';

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: string) => string | null;
}

export const validateField = (value: string, rules: ValidationRule): string | null => {
  if (rules.required && !value.trim()) {
    return 'This field is required';
  }

  if (value.trim()) {
    if (rules.minLength && value.length < rules.minLength) {
      return `Minimum ${rules.minLength} characters required`;
    }

    if (rules.maxLength && value.length > rules.maxLength) {
      return `Maximum ${rules.maxLength} characters allowed`;
    }

    if (rules.pattern && !rules.pattern.test(value)) {
      return 'Invalid format';
    }

    if (rules.custom) {
      const error = rules.custom(value);
      if (error) return error;
    }
  }

  return null;
};

export const validateForm = (
  values: Record<string, string>,
  rules: Record<string, ValidationRule>
): FormError[] => {
  const errors: FormError[] = [];

  for (const [field, rule] of Object.entries(rules)) {
    const error = validateField(values[field] || '', rule);
    if (error) {
      errors.push({ field, message: error });
    }
  }

  return errors;
};

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};
