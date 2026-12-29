import './style.css';
import { mountSalleShell } from './ui/shell';

const root = document.querySelector<HTMLElement>('#app');
if (root) {
  mountSalleShell(root);
}
