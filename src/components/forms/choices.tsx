/** One choice from a short list, as plain text with a gold underline. */
export function TextChoices({
  name,
  labelledBy,
  options,
  value,
  onChange,
}: {
  name: string;
  labelledBy: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-wrap gap-x-6 sm:gap-x-7">
      {options.map((option) => (
        <label key={option.value} className="relative cursor-pointer">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={onChange}
            className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-full"
          />
          <span className="pointer-events-none relative flex min-h-[44px] items-center whitespace-nowrap text-base text-[#57534e] underline decoration-transparent decoration-2 underline-offset-8 transition-colors duration-200 peer-checked:text-[#1f1b17] peer-checked:decoration-[#c2a060] peer-hover:text-[#1f1b17] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-[#1f1b17]">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}

export function CheckChoice({
  name,
  checked,
  onChange,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-h-[44px] w-fit cursor-pointer select-none items-center gap-2.5 text-[15px] text-[#1f1b17]">
      <span className="relative flex h-5 w-5 shrink-0">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={onChange}
          className="peer h-5 w-5 cursor-pointer appearance-none rounded-none border border-[#a89c8a] bg-transparent transition-colors hover:border-[#1f1b17] checked:border-[#1f1b17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1b17] forced-colors:appearance-auto"
        />
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true" className="pointer-events-none absolute inset-0 text-[#1f1b17] opacity-0 transition-opacity peer-checked:opacity-100 forced-colors:hidden">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 10.5l3.5 3.5L15 6.5" />
        </svg>
      </span>
      {children}
    </label>
  );
}
