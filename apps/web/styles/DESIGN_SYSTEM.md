# IdeaGPT Design System

## 1. Brand Palette

| Role | Value | Usage |
|---|---|---|
| Primary brand green | `#00C29A` | Primary actions, focus ring, brand accents |
| Secondary electric cyan | `#00E5FF` | Electric variant buttons, highlights, metadata accents |
| Supporting blue | `#3B82F6` | Info states, secondary accents |

### Gray Ramp

| Token | Value |
|---|---|
| gray-50 | `#fafafa` |
| gray-100 | `#f4f4f5` |
| gray-200 | `#e4e4e7` |
| gray-300 | `#d4d4d8` |
| gray-400 | `#a1a1aa` |
| gray-500 | `#71717a` |
| gray-600 | `#52525b` |
| gray-700 | `#3f3f46` |
| gray-800 | `#27272a` |
| gray-900 | `#18181b` |
| gray-950 | `#09090b` |

## 2. Semantic CSS Variables

These are the runtime source of truth, defined in `app/globals.css`:

| Variable | Value | Semantic Role |
|---|---|---|
| `--background` | `#101012` | Page background |
| `--foreground` | `#fafafa` | Primary text |
| `--card` | `#18181b` | Card surface |
| `--card-foreground` | `#fafafa` | Card text |
| `--popover` | `#18181b` | Popover surface |
| `--popover-foreground` | `#fafafa` | Popover text |
| `--primary` | `#00c29a` | Primary action color |
| `--primary-foreground` | `#101012` | Primary action text |
| `--secondary` | `#27272a` | Secondary surface |
| `--secondary-foreground` | `#fafafa` | Secondary text |
| `--muted` | `#27272a` | Muted surface |
| `--muted-foreground` | `#a1a1aa` | Muted text |
| `--accent` | `#0284c7` | Accent surface |
| `--accent-foreground` | `#ffffff` | Accent text |
| `--destructive` | `#ef4444` | Destructive action |
| `--destructive-foreground` | `#fafafa` | Destructive text |
| `--border` | `#27272a` | Default border |
| `--input` | `#27272a` | Input background |
| `--ring` | `#00c29a` | Focus ring |

## 3. TypeScript Token Mapping

The `styles/tokens/*.ts` files provide typed design references. They are **design-time** constants, not the runtime source of truth.

```typescript
import { colors, typography, spacing } from "@/styles/tokens";
```

These tokens document the intended design values but the actual rendered values come from the CSS variables in `globals.css`.

## 4. Typography Scale

| Token | Size | Weight | Usage |
|---|---|---|---|
| display | `clamp(3rem, 7vw + 1rem, 5rem)` | 900 | Hero headlines |
| hero | `clamp(2.25rem, 5vw + 1rem, 3.75rem)` | 800 | Hero subtitles |
| h1 | `clamp(1.75rem, 2.5vw + 1rem, 2.25rem)` | 700 | Page headings |
| h2 | `clamp(1.375rem, 1.75vw + 1rem, 1.75rem)` | 600 | Section headings |
| h3 | `1.25rem` | 600 | Card titles |
| body | `1rem` | 400 | Body text |
| bodySmall | `0.875rem` | 400 | Secondary text |
| label | `0.8125rem` | 600 | Labels, badges |
| micro | `0.75rem` | 400 | Metadata, timestamps |

Primary font: Plus Jakarta Sans
Secondary font: Monospace for technical metadata

## 5. Spacing Scale

Standardized spacing in multiples of 4px:

| Token | Value |
|---|---|
| 0.5 | 2px |
| 1 | 4px |
| 1.5 | 6px |
| 2 | 8px |
| 3 | 12px |
| 4 | 16px |
| 5 | 20px |
| 6 | 24px |
| 8 | 32px |
| 10 | 40px |
| 12 | 48px |

## 6. Focus and Accessibility Rules

### Focus Visible

- Focus ring color is `--ring` (`#00c29a`), **not** the electric cyan `#00E5FF`.
- Focus ring appears only on `:focus-visible`, never on mouse click.
- Disabled controls have **no** focus styling.
- Focus ring offset: `focus-visible:ring-offset-2`.

### Contrast

- Primary text on dark surfaces: `#fafafa` on `#101012` (high contrast).
- Muted text: `#a1a1aa` on `#27272a` (sufficient for secondary information).
- Primary button text: `#101012` on `#00c29a` (high contrast).

### Focus Color Distinction

The keyboard focus color (`#00c29a`) is **not** the same as the electric cyan accent (`#00E5FF`). This ensures:
- Keyboard users can clearly identify focus location.
- The electric cyan retains its role as a visual accent/highlight.
- Focus visibility works against all dark surfaces.

## 7. Shared Primitive Conventions

### Button

- Variants: `default`, `electric`, `destructive`, `outline`, `secondary`, `ghost`, `link`.
- Hover behavior is per-variant, not universal.
- Disabled state: `pointer-events-none`, `opacity-50`.
- Focus: `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`.
- Icon size: `w-4 h-4` (via SVG constraints).

### Input

- Border: `border-input` (CSS variable `--input`).
- Background: `bg-transparent`.
- Text: `text-foreground`.
- Placeholder: `placeholder:text-muted-foreground`.
- Focus: `focus-visible:ring-1 focus-visible:ring-ring`.
- Hover: `hover:border-zinc-700` (preserves dark appearance).
- Text color override: `text-white` (dark-first application).
- Disabled: `cursor-not-allowed`, `opacity-50`.

### Textarea

Same conventions as Input, with `min-h-[80px]` default height.

### Card

- Base: `rounded-xl border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm`.
- Consumers can override with custom backgrounds (e.g., `bg-[#0b0b0d]`).
- Composition: `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.

## 8. Integration Instructions for Dashboard Routes

When integrating shared primitives into a dashboard route:

1. **Import from UI package:**
   ```typescript
   import { Input } from "@/components/ui/input";
   import { Button } from "@/components/ui/button";
   import { Card } from "@/components/ui/card";
   ```

2. **Use semantic tokens, not hardcoded colors:**
   - Use `border-input`, `bg-transparent`, `text-foreground` for inputs.
   - Use `focus-visible:ring-ring` for focus states.
   - Use variant classes for buttons, not manual color overrides.

3. **Preserve existing business logic:**
   - Do not change mutation hooks, API calls, or validation.
   - Do not change routing or navigation behavior.

4. **Add pending state to action buttons:**
   - Pass `isPending` from the mutation to the button's `disabled` prop.
   - Show a loading spinner when pending.
   - Prevent double submission at the handler level.

5. **Use toast for success/error feedback:**
   - Success toasts fire in `onSuccess` of mutations.
   - Error toasts are handled by the API interceptor.
   - Do not show success before the mutation completes.

6. **Test after integration:**
   - Run `pnpm --filter web run typecheck`.
   - Run `pnpm --filter web run lint`.
   - Run `pnpm --filter web run test`.
   - Run `pnpm --filter web run build`.
