export interface AppBootInfo {
  readonly title: string;
}

export const bootInfo: AppBootInfo = {
  title: 'Petite Ink',
};

const appElement = document.querySelector<HTMLElement>('#app');
if (appElement) {
  appElement.dataset.ready = 'true';
}
