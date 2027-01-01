import { ng } from './nen.js';
export const THANG = ng((i) => 'Tháng ' + i, (i) => ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][i - 1]);
