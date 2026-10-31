export interface SegmentedOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface Segmented<T extends string> {
  readonly element: HTMLDivElement;
  readonly setValue: (value: T) => void;
}

/** A labelled group of toggle buttons where exactly one is pressed. */
export function createSegmented<T extends string>(
  label: string,
  options: readonly SegmentedOption<T>[],
  onSelect: (value: T) => void,
): Segmented<T> {
  const group = document.createElement('div');
  group.role = 'group';
  group.ariaLabel = label;
  group.dataset.shell = 'segmented-group';
  const buttons = options.map(({ value, label: text }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', () => onSelect(value));
    group.append(button);
    return { value, button };
  });
  return {
    element: group,
    setValue(selected) {
      for (const { value, button } of buttons) {
        button.ariaPressed = String(value === selected);
      }
    },
  };
}
