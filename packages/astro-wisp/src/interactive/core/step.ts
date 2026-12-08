export interface Step<S = unknown> {
  label?: string;
  caption: string;
  state: S;
}
