// The eight passages that come alive: the same eight the church windows show.
import { J } from './engine.js';
export const SCENES = [
  { id: 'light', b: 0, c: 1, v: 3, pane: J.gold, tint: ['#1a1550', '#ffb63a'], name: 'Let there be light', ref: 'Genesis 1:3', tap: 'Touch the darkness' },
  { id: 'bow', b: 0, c: 9, v: 13, pane: J.emerald, tint: ['#3d7fae', '#7ec86a'], name: 'The bow in the cloud', ref: 'Genesis 9:13', tap: 'Touch the rain' },
  { id: 'sea', b: 1, c: 14, v: 22, pane: J.sky, tint: ['#0f6c9c', '#e0b060'], name: 'Through the midst of the sea', ref: 'Exodus 14:22', tap: 'Touch the sea' },
  { id: 'shepherd', b: 18, c: 23, v: 1, pane: J.leaf, tint: ['#5a9a3c', '#8fd0e8'], name: 'The LORD is my shepherd', ref: 'Psalm 23:1', tap: 'Touch the staff' },
  { id: 'star', b: 41, c: 2, v: 11, pane: J.cobalt, tint: ['#10184e', '#d9a040'], name: 'Unto you is born this day', ref: 'Luke 2:11', tap: 'Touch the night sky' },
  { id: 'loaves', b: 42, c: 6, v: 11, pane: J.amber, tint: ['#c98a34', '#6fae4a'], name: 'Five loaves and two fishes', ref: 'John 6:11', tap: 'Touch the basket' },
  { id: 'storm', b: 40, c: 4, v: 39, pane: J.violet, tint: ['#2a2f66', '#5a8fb0'], name: 'Peace, be still', ref: 'Mark 4:39', tap: 'Touch the storm' },
  { id: 'risen', b: 39, c: 28, v: 6, pane: J.ruby, tint: ['#8a4a6a', '#ffc870'], name: 'He is risen', ref: 'Matthew 28:6', tap: 'Touch the stone' }
];
