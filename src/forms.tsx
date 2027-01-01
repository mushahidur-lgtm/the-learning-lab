import { useId, useState, type FormEvent, type ReactNode } from "react";
import type { Category } from "./model.ts";
import { useData } from "./store.ts";
import { Icon } from "./ui.tsx";

/** Runs a save: blocks double presses, and shows what went wrong next to the button. */
export function useAction() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const run = async (f: () => Promise<unknown>) => {
    if (busy) return false;
    setBusy(true);
    setError("");
    try {
      await f();
      return true;
    } catch (e: any) {
      setError(e?.message || "That didn't work. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  return {
    busy,
    run,
    error: error && (
      <p className="error" role="alert">
        {error}
      </p>
    ),
  };
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  error?: string;
  area?: number;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  maxLength?: number;
  minLength?: number;
  min?: string;
  inputMode?: "numeric";
  placeholder?: string;
  readOnly?: boolean;
};
export function Field({ label, value, onChange, hint, error, area, ...rest }: FieldProps) {
  const id = useId(),
    about = hint || error ? id + "h" : undefined;
  const props = {
    ...rest,
    id,
    value,
    "aria-describedby": about,
    "aria-invalid": error ? true : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {area ? <textarea rows={area} {...props} /> : <input {...props} />}
      {(error || hint) && (
        <span id={about} className={error ? "error" : "soft"}>
          {error || hint}
        </span>
      )}
    </div>
  );
}

export function Pick({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)}>
        {children}
      </select>
    </label>
  );
}
export const SubcategoryOptions = ({ tree }: { tree: Category[] }) =>
  tree
    .filter(c => c.children.length)
    .map(c => (
      <optgroup key={c.id} label={c.title}>
        {c.children.map(s => (
          <option key={s.id} value={s.id}>
            {s.title}
          </option>
        ))}
      </optgroup>
    ));

/** Where a new course goes: a subcategory there is, or names for the first one. */
export function usePlace(group = "") {
  const { tree } = useData(),
    subs = tree.flatMap(c => c.children),
    [id, setId] = useState(group),
    [category, setCategory] = useState(tree[0]?.title ?? "Certifications"),
    [subcategory, setSubcategory] = useState("My courses");
  const where = subs.some(s => s.id === id) ? id : subs.at(0)?.id;
  return {
    place: where ?? { category: category.trim(), subcategory: subcategory.trim() },
    named: !!where || !!(category.trim() && subcategory.trim()),
    fields: where ? (
      <Pick label="Category" value={where} onChange={setId}>
        <SubcategoryOptions tree={tree} />
      </Pick>
    ) : (
      <>
        <Field label="Category" value={category} onChange={setCategory} required maxLength={120} />
        <Field
          label="Subcategory"
          value={subcategory}
          onChange={setSubcategory}
          required
          maxLength={120}
          hint="Both are made for you. You can rename them later."
        />
      </>
    ),
  };
}

export async function copyText(text: string, instead = "Choose See the text, and copy it from there.") {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    throw new Error(`The browser couldn't copy it. ${instead}`);
  }
}

/** For what can't be undone: the first press names the loss, the second does it. Keep has the focus, so a double press is harmless. */
export function Confirm({
  label,
  sure,
  onYes,
  disabled,
  yes = "Delete",
}: {
  label: string;
  sure: string;
  yes?: string;
  onYes: () => void;
  disabled?: boolean;
}) {
  const [asked, ask] = useState(false);
  return asked ? (
    <span className="confirm" role="group" aria-label={sure}>
      <span role="status">{sure}</span>{" "}
      <button type="button" className="btn" disabled={disabled} onClick={onYes}>
        {yes}
      </button>{" "}
      <button type="button" className="btn two" autoFocus onClick={() => ask(false)}>
        Keep
      </button>
    </span>
  ) : (
    <button type="button" className="btn two" onClick={() => ask(true)}>
      {label}
    </button>
  );
}

export const submit = (f: () => void) => (e: FormEvent) => {
  e.preventDefault();
  f();
};

/** Up and down buttons, the same everywhere something can be sorted. */
export const Order = ({
  name,
  first,
  last,
  onMove,
  busy,
}: {
  name: string;
  first: boolean;
  last: boolean;
  onMove: (by: -1 | 1) => void;
  busy?: boolean;
}) => (
  <span className="order">
    <button
      type="button"
      className="bare"
      aria-label={`Move ${name} up`}
      aria-disabled={first || busy}
      onClick={() => !first && !busy && onMove(-1)}
    >
      <Icon name="up" />
    </button>
    <button
      type="button"
      className="bare"
      aria-label={`Move ${name} down`}
      aria-disabled={last || busy}
      onClick={() => !last && !busy && onMove(1)}
    >
      <Icon name="down" />
    </button>
  </span>
);
