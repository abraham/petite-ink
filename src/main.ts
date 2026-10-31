import { mountHostThemeSwitcher } from './components/HostThemeSwitcher.ts';
import { DEFAULT_HOST_FRAMEWORK_ID } from './data/frameworks.ts';

const switcherMount = document.querySelector<HTMLElement>('#host-switcher-mount');
if (switcherMount) {
  mountHostThemeSwitcher(switcherMount, {
    initial: { hostId: DEFAULT_HOST_FRAMEWORK_ID, scheme: 'system', nativeWidth: false },
  });
}
