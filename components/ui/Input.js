'use client'

export default function Input({
  label,
  error,
  className = '',
  wrapperClassName = '',
  type = 'text',
  ...props
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${wrapperClassName}`}>
      {label && (
        <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
          {label}
        </label>
      )}
      <input
        type={type}
        className={`w-full px-4 py-2.5 rounded-xl border text-sm bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder-neutral-400 transition-colors
          ${
            error
              ? 'border-red-400 focus:ring-red-400'
              : 'border-neutral-200 dark:border-neutral-700 focus:ring-neutral-900 dark:focus:ring-white'
          }
          focus:outline-none focus:ring-2 focus:ring-offset-0
          ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
