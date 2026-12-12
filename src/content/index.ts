import type { Activity, Visual, WorldId } from '../core/types';
import { ZAHLEN } from './zahlen';
import { SPRACHE } from './sprache';
import { LOGIK } from './logik';
import { GEDAECHTNIS, KONZENTRATION } from './gedaechtnis';
import { BILDER, BUCHSTABEN, GEFUEHLE, GERAEUSCHE, KNOBELN, SCHREIBEN } from './weitere';

export interface World { id: WorldId; title: string; spoken: string; icon: Visual; tint: string }

export const WORLDS: World[] = [
  { id: 'zahlen', title: 'Zahlenwelt', spoken: 'Zahlenwelt', icon: { t: 'dots', n: 3, layout: 'dice' }, tint: '#fde7c8' },
  { id: 'sprache', title: 'Sprachwelt', spoken: 'Sprachwelt', icon: { t: 'scene', scene: 'hund_ball' }, tint: '#f9d9e4' },
  { id: 'buchstaben', title: 'Buchstabenwelt', spoken: 'Buchstabenwelt', icon: { t: 'text', text: 'Aa', big: true }, tint: '#dde9fb' },
  { id: 'logik', title: 'Logikwelt', spoken: 'Logikwelt', icon: { t: 'matrix', cols: 2, cells: [{ t: 'shape', shape: 'kreis', color: 'rot' }, { t: 'shape', shape: 'kreis', color: 'blau' }, { t: 'shape', shape: 'dreieck', color: 'rot' }, null] }, tint: '#e6dcf7' },
  { id: 'gedaechtnis', title: 'Gedächtniswelt', spoken: 'Gedächtniswelt', icon: { t: 'pic', name: 'stern' }, tint: '#fff0b8' },
  { id: 'konzentration', title: 'Konzentrationswelt', spoken: 'Konzentrationswelt', icon: { t: 'shape', shape: 'kreis', color: 'gruen' }, tint: '#d9f0e0' },
  { id: 'bilder', title: 'Bilderwelt', spoken: 'Bilderwelt', icon: { t: 'poly', cells: [[0, 0], [1, 0], [2, 0], [2, 1]], color: 'blau' }, tint: '#d8eef3' },
  { id: 'geraeusche', title: 'Geräuschewelt', spoken: 'Geräuschewelt', icon: { t: 'text', text: '♪', big: true }, tint: '#fbe1d3' },
  { id: 'schreiben', title: 'Schreibwerkstatt', spoken: 'Schreibwerkstatt', icon: { t: 'text', text: '∿', big: true }, tint: '#efe6d8' },
  { id: 'gefuehle', title: 'Gefühlswelt', spoken: 'Gefühlswelt', icon: { t: 'face', emotion: 'froh' }, tint: '#fcdcd6' },
  { id: 'knobeln', title: 'Knobelwelt', spoken: 'Knobelwelt', icon: { t: 'text', text: '?', big: true }, tint: '#e2e0f5' },
];

export const ACTIVITIES: Activity[] = [...ZAHLEN, ...SPRACHE, ...BUCHSTABEN, ...LOGIK, ...GEDAECHTNIS, ...KONZENTRATION, ...BILDER, ...GERAEUSCHE, ...SCHREIBEN, ...GEFUEHLE, ...KNOBELN];
export const activityById = (id: string) => ACTIVITIES.find((a) => a.id === id);
export const activitiesOf = (w: WorldId) => ACTIVITIES.filter((a) => a.world === w);
