'use client';

import { useState, useEffect, useCallback } from 'react';
import { X, Loader2, Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export interface FormField {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'date' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'file';
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  options?: { value: string; label: string }[];
  rows?: number;
  accept?: string;
  helpText?: string;
  validation?: (value: any) => string | null;
  dependsOn?: string;
  showWhen?: (formData: Record<string, any>) => boolean;
}

export interface FormModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  fields: FormField[];
  initialData?: Record<string, any>;
  onSubmit: (data: Record<string, any>) => Promise<void>;
  submitLabel?: string;
  cancelLabel?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  loading?: boolean;
  showFooter?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  resetOnClose?: boolean;
}

export function FormModal({
  open,
  onClose,
  title,
  description,
  fields,
  initialData = {},
  onSubmit,
  submitLabel = 'Simpan',
  cancelLabel = 'Batal',
  size = 'md',
  loading = false,
  showFooter = true,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  resetOnClose = true,
}: FormModalProps) {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      const data = { ...initialData };
      fields.forEach(field => {
        if (data[field.name] === undefined && field.type === 'checkbox') {
          data[field.name] = false;
        }
      });
      setFormData(data);
      setErrors({});
      setTouched({});
      setSubmitStatus('idle');
    } else if (resetOnClose) {
      setFormData({});
      setErrors({});
      setTouched({});
      setSubmitStatus('idle');
    }
  }, [open, initialData, fields, resetOnClose]);

  useEffect(() => {
    if (!closeOnEscape) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, closeOnEscape, onClose]);

  const validateField = useCallback((name: string, value: any): string | null => {
    const field = fields.find(f => f.name === name);
    if (!field?.validation) return null;
    return field.validation(value);
  }, [fields]);

  const validateAll = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    fields.forEach(field => {
      if (field.showWhen && !field.showWhen(formData)) return;
      if (field.disabled) return;

      const error = validateField(field.name, formData[field.name]);
      if (error) {
        newErrors[field.name] = error;
        isValid = false;
      }

      if (field.required && (formData[field.name] === undefined || formData[field.name] === '' || (field.type === 'checkbox' && !formData[field.name]))) {
        newErrors[field.name] = `${field.label} wajib diisi`;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [fields, formData, validateField]);

  const handleChange = useCallback((name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error || '' }));
    }
  }, [touched, validateField]);

  const handleBlur = useCallback((name: string) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, formData[name]);
    if (error) setErrors(prev => ({ ...prev, [name]: error }));
  }, [formData, validateField]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      await onSubmit(formData);
      setSubmitStatus('success');
      setTimeout(() => {
        onClose();
        setSubmitStatus('idle');
      }, 1000);
    } catch (error) {
      setSubmitStatus('error');
      console.error('Submit error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const visibleFields = fields.filter(field => !field.showWhen || field.showWhen(formData));

  if (!open || !mounted) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-5xl',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        {/* Overlay */}
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={closeOnOverlayClick ? onClose : undefined}
          aria-hidden="true"
        />

        {/* Modal */}
        <div
          className={cn(
            'relative w-full bg-white rounded-2xl shadow-xl transform transition-all duration-200',
            sizeClasses[size]
          )}
          onClick={e => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur z-10 rounded-t-2xl">
            <div>
              <h2 id="modal-title" className="text-lg font-semibold text-gray-900">{title}</h2>
              {description && <p className="text-sm text-gray-500 mt-0.5">{description}</p>}
            </div>
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className={cn(
                'p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors',
                isSubmitting && 'opacity-50 cursor-not-allowed'
              )}
              aria-label="Tutup modal"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="p-5 max-h-[70vh] overflow-y-auto">
            {submitStatus === 'success' && (
              <div className="mb-4 flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700">
                <Check size={18} className="shrink-0" />
                <span className="text-sm font-medium">Berhasil disimpan!</span>
              </div>
            )}

            {submitStatus === 'error' && (
              <div className="mb-4 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <X size={18} className="shrink-0" />
                <span className="text-sm font-medium">Gagal menyimpan. Silakan coba lagi.</span>
              </div>
            )}

            <div className="space-y-5">
              {visibleFields.map((field, index) => {
                const error = errors[field.name];
                const isTouched = touched[field.name];
                const showError = error && (isTouched || isSubmitting);
                const FieldComponent = field.type === 'textarea' ? 'textarea' : field.type === 'select' ? 'select' : 'input';

                return (
                  <div key={field.name} className={cn('space-y-1.5', field.disabled && 'opacity-50')}>
                    <label
                      htmlFor={field.name}
                      className={cn(
                        'block text-sm font-medium text-gray-700',
                        field.required && 'after:content-["*"] after:text-red-500 after:ml-0.5'
                      )}
                    >
                      {field.label}
                    </label>

                    {field.type === 'textarea' && (
                      <textarea
                        id={field.name}
                        name={field.name}
                        rows={field.rows || 3}
                        placeholder={field.placeholder}
                        value={formData[field.name] || ''}
                        onChange={e => handleChange(field.name, e.target.value)}
                        onBlur={() => handleBlur(field.name)}
                        disabled={field.disabled || isSubmitting}
                        required={field.required}
                        className={cn(
                          'flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          'placeholder:text-muted-foreground',
                          'disabled:cursor-not-allowed disabled:opacity-50',
                          showError && 'border-red-500 focus-visible:ring-red-500/20 focus-visible:border-red-500'
                        )}
                      />
                    )}

                    {field.type === 'select' && (
                      <select
                        id={field.name}
                        name={field.name}
                        value={formData[field.name] || ''}
                        onChange={e => handleChange(field.name, e.target.value)}
                        onBlur={() => handleBlur(field.name)}
                        disabled={field.disabled || isSubmitting}
                        required={field.required}
                        className={cn(
                          'flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          'disabled:cursor-not-allowed disabled:opacity-50',
                          showError && 'border-red-500 focus-visible:ring-red-500/20 focus-visible:border-red-500'
                        )}
                      >
                        <option value="">- Pilih {field.label} -</option>
                        {field.options?.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    )}

                    {field.type === 'checkbox' && (
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={field.name}
                          name={field.name}
                          checked={formData[field.name] || false}
                          onChange={e => handleChange(field.name, e.target.checked)}
                          onBlur={() => handleBlur(field.name)}
                          disabled={field.disabled || isSubmitting}
                          required={field.required}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:ring-offset-2"
                        />
                        <label htmlFor={field.name} className="text-sm text-gray-700 cursor-pointer">
                          {field.label}
                        </label>
                      </div>
                    )}

                    {field.type === 'radio' && field.options && (
                      <div className="flex flex-wrap gap-4" role="radiogroup" aria-label={field.label}>
                        {field.options.map(opt => (
                          <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name={field.name}
                              value={opt.value}
                              checked={formData[field.name] === opt.value}
                              onChange={e => handleChange(field.name, e.target.value)}
                              onBlur={() => handleBlur(field.name)}
                              disabled={field.disabled || isSubmitting}
                              required={field.required}
                              className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500/20"
                            />
                            <span className="text-sm text-gray-700">{opt.label}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    {field.type === 'file' && (
                      <div className="space-y-2">
                        <input
                          type="file"
                          id={field.name}
                          name={field.name}
                          accept={field.accept}
                          onChange={e => handleChange(field.name, e.target.files?.[0])}
                          onBlur={() => handleBlur(field.name)}
                          disabled={field.disabled || isSubmitting}
                          required={field.required}
                          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                        {formData[field.name] && (
                          <p className="text-xs text-gray-500">File dipilih: {formData[field.name].name}</p>
                        )}
                      </div>
                    )}

                    {!['textarea', 'select', 'checkbox', 'radio', 'file'].includes(field.type || 'text') && (
                      <input
                        type={field.type || 'text'}
                        id={field.name}
                        name={field.name}
                        placeholder={field.placeholder}
                        value={formData[field.name] || ''}
                        onChange={e => handleChange(field.name, e.target.value)}
                        onBlur={() => handleBlur(field.name)}
                        disabled={field.disabled || isSubmitting}
                        required={field.required}
                        className={cn(
                          'flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          'placeholder:text-muted-foreground',
                          'disabled:cursor-not-allowed disabled:opacity-50',
                          showError && 'border-red-500 focus-visible:ring-red-500/20 focus-visible:border-red-500'
                        )}
                      />
                    )}

                    {showError && (
                      <p className="text-sm text-red-600 flex items-center gap-1" role="alert">
                        <X size={12} /> {error}
                      </p>
                    )}

                    {field.helpText && !showError && (
                      <p className="text-xs text-gray-500">{field.helpText}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </form>

          {/* Footer */}
          {showFooter && (
            <div className="flex items-center justify-end gap-3 p-5 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={isSubmitting}
              >
                {cancelLabel}
              </Button>
              <Button
                type="submit"
                form={formData}
                loading={isSubmitting}
                icon={isSubmitting ? <Loader2 size={16} className="animate-spin" /> : undefined}
              >
                {submitLabel}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}